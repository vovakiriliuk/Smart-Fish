import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Notification,
  NotificationDocument,
  NotificationType,
} from './schemas/notification.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly model: Model<NotificationDocument>,
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
    private readonly config: ConfigService,
  ) {}

  async create(input: {
    recipient: string | Types.ObjectId;
    sender: string | Types.ObjectId;
    type: NotificationType;
    post?: string | Types.ObjectId;
    comment?: string | Types.ObjectId;
    message: string;
  }) {
    if (String(input.recipient) === String(input.sender)) return null;
    const notification = await this.model.create(input);
    void this.sendEmail(notification);
    return notification;
  }

  async list(recipient: string, cursor?: string, limit = 20) {
    const query: Record<string, unknown> = {
      recipient: new Types.ObjectId(recipient),
    };
    if (cursor && Types.ObjectId.isValid(cursor)) {
      query._id = { $lt: new Types.ObjectId(cursor) };
    }
    const rows = await this.model
      .find(query)
      .sort({ _id: -1 })
      .limit(Math.min(limit, 50) + 1)
      .populate('sender', 'username displayName avatarUrl')
      .populate('post', 'text images')
      .populate('comment', 'text')
      .lean()
      .exec();
    const hasNextPage = rows.length > Math.min(limit, 50);
    if (hasNextPage) rows.pop();
    return {
      data: rows,
      meta: {
        nextCursor:
          hasNextPage && rows.length ? rows[rows.length - 1]._id : null,
      },
    };
  }

  unreadCount(recipient: string) {
    return this.model.countDocuments({ recipient, isRead: false }).exec();
  }

  markRead(id: string, recipient: string) {
    return this.model
      .findOneAndUpdate({ _id: id, recipient }, { isRead: true }, { new: true })
      .lean()
      .exec();
  }

  async markAllRead(recipient: string) {
    const result = await this.model
      .updateMany({ recipient, isRead: false }, { isRead: true })
      .exec();
    return { updated: result.modifiedCount };
  }

  private async sendEmail(notification: NotificationDocument) {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    const from = this.config.get<string>('RESEND_FROM_EMAIL');
    if (!apiKey || !from) return;
    const recipient = await this.users
      .findById(notification.recipient)
      .select('email displayName')
      .lean()
      .exec();
    if (!recipient?.email) return;
    try {
      const resend = new Resend(apiKey);
      const result = await resend.emails.send({
        from,
        to: [recipient.email],
        subject: 'Нова активність у SmartFish',
        html: `<p>${notification.message}</p>`,
      });
      if (!result.error)
        await this.model
          .updateOne({ _id: notification._id }, { emailSent: true })
          .exec();
    } catch {
      /* email must not break social actions */
    }
  }
}
