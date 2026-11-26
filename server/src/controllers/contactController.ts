import { Request, Response } from 'express';
import { store } from '../seed/seedData.js';
import { ContactMessageModel } from '../models/ContactMessage.js';
import { ConversationModel } from '../models/Conversation.js';
import { MessageModel } from '../models/Message.js';
import { isConnectedToMongo } from '../config/db.js';
import { sendContactNotification } from '../services/emailService.js';
import { notifyNewContact, notifyNewMessage } from '../services/websocketService.js';
import { dispatchAdminNotifications, getAdminRecipientIds } from '../utils/adminNotifications.js';

export const submitContact = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const newContact = {
      _id: `cnt_${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim() || '',
      subject: subject?.trim() || 'General Contact',
      message: message.trim(),
      status: 'UNREAD' as const,
      createdAt: new Date(),
    };

    // Dispatch transactional email via Brevo relay asynchronously
    sendContactNotification({ name, email, phone, subject, message }).catch((err) => {
      console.warn('[Brevo Contact Email Dispatch Error]:', err?.message);
    });

    const adminIds = await getAdminRecipientIds();
    const convId = `conv_contact_${Date.now()}`;
    const newConv = {
      _id: convId,
      clientName: newContact.name,
      clientEmail: newContact.email,
      clientAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(newContact.name)}&background=262626&color=fff&bold=true`,
      projectSubject: newContact.subject || 'Inbound Web Inquiry',
      participants: adminIds,
      lastMessage: newContact.message,
      time: 'Just now',
      unreadCount: 1,
      online: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const firstMsg = {
      _id: `msg_${Date.now()}`,
      id: `msg_${Date.now()}`,
      conversationId: convId,
      senderId: 'usr_guest',
      senderName: newContact.name,
      senderRole: 'USER',
      text: newContact.message,
      message: newContact.message,
      attachments: [],
      isRead: false,
      createdAt: new Date(),
    };

    let savedContact: any = newContact;
    if (isConnectedToMongo) {
      const created = await ContactMessageModel.create(newContact);
      savedContact = created.toObject ? created.toObject() : created;
      try {
        await ConversationModel.create(newConv);
        await MessageModel.create(firstMsg);
      } catch (convErr) {
        console.warn('[Contact Conversation Sync Warning]:', (convErr as Error).message);
      }
    } else {
      store.contactMessages.unshift(newContact);
      store.conversations.unshift(newConv);
      store.messages.push(firstMsg);
    }

    notifyNewContact(savedContact);
    notifyNewMessage(firstMsg);
    await dispatchAdminNotifications({
      title: 'New Contact Form Submission',
      message: `From ${newContact.name} (${newContact.email}): ${newContact.subject}`,
      type: 'INQUIRY',
      referenceId: String(savedContact._id),
    });

    return res.status(201).json({
      success: true,
      message: 'Message sent! Our team will get back to you within 24 hours.',
      data: savedContact,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
