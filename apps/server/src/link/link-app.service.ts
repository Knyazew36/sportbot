import { BadRequestException, Injectable } from '@nestjs/common';

import { BotChannelKey } from '@/bot';

import { AccountSummaryResponseDto } from './dto/account-summary.response.dto';
import { LinkCodeResponseDto } from './dto/link-code.response.dto';
import { LinkEmailCodeResponseDto } from './dto/link-email-code.response.dto';
import { LinkEmailConfirmDto } from './dto/link-email-confirm.dto';
import { LinkEmailUnlinkResponseDto } from './dto/link-email-unlink.response.dto';
import { LinkStateResponseDto } from './dto/link-state.response.dto';
import { LinkEmailService } from './link-email.service';
import { LinkService } from './link.service';

/** Способы входа в профиле (frontend-tz, 13.7): мессенджеры и почта, куда писать. */
@Injectable()
export class LinkAppService {
  constructor(
    private readonly links: LinkService,
    private readonly emails: LinkEmailService,
  ) {}

  public async state(userId: number): Promise<LinkStateResponseDto> {
    const state = await this.links.state(userId);
    return { ...state, available: this.links.available() };
  }

  public createCode(
    userId: number,
    channel?: BotChannelKey,
  ): Promise<LinkCodeResponseDto> {
    return this.links.codeLink(userId, channel);
  }

  public async summary(userId: number): Promise<AccountSummaryResponseDto> {
    const summary = await this.links.summary(userId);
    return { ...summary, since: summary.since?.toISOString() ?? null };
  }

  public async requestEmail(
    userId: number,
    email: string,
  ): Promise<LinkEmailCodeResponseDto> {
    await this.emails.requestCode(userId, email);
    return { email };
  }

  public async confirmEmail(
    userId: number,
    dto: LinkEmailConfirmDto,
  ): Promise<LinkStateResponseDto> {
    await this.emails.confirm(userId, dto);
    return this.state(userId);
  }

  public async unlinkEmail(
    userId: number,
    byMessenger: boolean,
    currentPassword?: string,
  ): Promise<LinkEmailUnlinkResponseDto> {
    const accessToken = await this.emails.unlink(
      userId,
      byMessenger,
      currentPassword,
    );
    return { ...(await this.state(userId)), accessToken };
  }

  public async unlink(
    userId: number,
    channel: BotChannelKey,
  ): Promise<LinkStateResponseDto> {
    await this.links.unlink(userId, channel);
    return this.state(userId);
  }

  public async notify(
    userId: number,
    channels: BotChannelKey[],
  ): Promise<LinkStateResponseDto> {
    const { linked } = await this.links.state(userId);
    if (channels.some((c) => !linked.includes(c)))
      throw new BadRequestException('Этот мессенджер не привязан.');
    await this.links.setNotifyChannels(userId, channels);
    return this.state(userId);
  }
}
