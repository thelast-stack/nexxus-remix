/**
 * Express router para /api/messages com requireAuth + audit.
 *
 * Substitui os 4 handlers actuais em server.ts:
 *   GET  /api/messages
 *   POST /api/messages/send
 *   POST /api/messages/sync
 *   POST /api/messages/read
 *
 * Integração em server.ts:
 *
 *   import { messagesRouter } from './src/shared/messaging/routes';
 *   app.use('/api/messages', messagesRouter);
 *   // remover os 4 handlers antigos e serverMessagesMap
 */

import { Router } from 'express';
import { requireAuth } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { getAllMessages, saveMessage, syncMessagesBatch } from './firestoreMessages';
import { recordAudit } from '../audit/middleware';
import type { InternalMessage } from '../../types';

export const messagesRouter = Router();

// Todas as rotas exigem autenticação
messagesRouter.use(requireAuth);

/**
 * GET /api/messages — obter todas as mensagens
 */
messagesRouter.get('/', async (req, res) => {
  try {
    const messages = await getAllMessages();
    res.json({ success: true, messages });
  } catch (err: any) {
    console.error('[messages] Erro ao listar:', err);
    res.status(500).json({ error: err.message || 'Falha ao listar mensagens' });
  }
});

/**
 * POST /api/messages/send — enviar / persistir mensagem
 */
messagesRouter.post(
  '/send',
  auditMiddleware('CTRL', 'messages', 'create'),
  async (req, res) => {
    const { message } = req.body || {};
    if (!message || !message.id || !message.content) {
      return res.status(400).json({ error: 'Mensagem inválida' });
    }

    try {
      const saved = await saveMessage({
        ...message,
        senderId: req.user?.uid || message.senderId,
      });
      res.json({ success: true, message: saved });
    } catch (err: any) {
      console.error('[messages] Erro ao gravar:', err);
      res.status(500).json({ error: err.message || 'Falha ao gravar mensagem' });
    }
  }
);

/**
 * POST /api/messages/sync — sincronizar lote
 */
messagesRouter.post(
  '/sync',
  auditMiddleware('CTRL', 'messages', 'update'),
  async (req, res) => {
    const { messages = [] } = req.body || {};
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages deve ser um array' });
    }

    try {
      const all = await syncMessagesBatch(messages as InternalMessage[]);
      res.json({ success: true, messages: all });
    } catch (err: any) {
      console.error('[messages] Erro na sincronização:', err);
      res.status(500).json({ error: err.message || 'Falha na sincronização' });
    }
  }
);

/**
 * POST /api/messages/read — marcar como lidas
 */
messagesRouter.post(
  '/read',
  auditMiddleware('CTRL', 'messages', 'update'),
  async (req, res) => {
    const { messageIds = [], userId } = req.body || {};
    if (!Array.isArray(messageIds) || !userId) {
      return res.status(400).json({ error: 'messageIds e userId são obrigatórios' });
    }

    try {
      // Para cada mensagem, adiciona userId a readBy via merge
      const { doc, setDoc } = await import('firebase-admin/firestore');
      const { getAdminDb } = await import('./firestoreAdminDb');
      const db = getAdminDb();

      for (const id of messageIds) {
        // Buscar readBy actual e fazer merge
        const ref = doc(db, 'messages', id);
        await setDoc(ref, { readBy: [...new Set([...(req.body?.existingReadBy || []), userId])] }, { merge: true });
      }

      // Registar audit
      await recordAudit({
        userId: req.user?.uid || 'unknown',
        userRole: req.user?.role as string | undefined,
        domain: 'CTRL',
        action: 'update',
        entity: 'messages',
        entityId: `batch:${messageIds.length}`,
        method: req.method,
        path: req.originalUrl,
        reason: `Marcadas ${messageIds.length} mensagens como lidas por ${userId}`,
      });

      res.json({ success: true });
    } catch (err: any) {
      console.error('[messages] Erro ao marcar leitura:', err);
      res.status(500).json({ error: err.message || 'Falha ao marcar leitura' });
    }
  }
);
