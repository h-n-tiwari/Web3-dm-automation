import { Suspense } from "react";
import ConnectAccounts from "@/components/connect-accounts";
import ConnectTelegram from "@/components/connect-telegram";
import ConnectYoutube from "@/components/connect-youtube";
import ConnectFacebook from "@/components/connect-facebook";
import { prisma } from "@/server/prisma";
import { requirePageSession } from "@/server/utils/page-auth";

export default function ConnectPage() {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Connect Accounts</h1>

      <p className="mb-8 text-gray-400">
        Link your social accounts to enable automations.
      </p>

      <Suspense fallback={<p>Checking connected accounts...</p>}>
        <ConnectedAccountsPanel />
      </Suspense>
    </div>
  );
}

// Authenticate the user once
async function ConnectedAccountsPanel() {
  const session = await requirePageSession();
  const userId = session.user.id;

  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<ConnectionSkeleton />}>
        <TwitterContent userId={userId} />
      </Suspense>

      <Suspense fallback={<ConnectionSkeleton />}>
        <TelegramContent userId={userId} />
      </Suspense>

      <Suspense fallback={<ConnectionSkeleton />}>
        <YoutubeContent userId={userId} />
      </Suspense>

      <Suspense fallback={<ConnectionSkeleton />}>
        <FacebookContent userId={userId} />
      </Suspense>
    </div>
  );
}

// Twitter
async function TwitterContent({ userId }: { userId: string }) {
  const twitterAccount = await prisma.account.findFirst({
    where: {
      userId,
      providerId: "twitter",
    },
    select: {
      id: true,
    },
  });

  return <ConnectAccounts isTwitterConnected={!!twitterAccount} />;
}

// Telegram
async function TelegramContent({ userId }: { userId: string }) {
  const telegramBot = await prisma.telegramBot.findUnique({
    where: {
      userId,
    },
    select: {
      username: true,
    },
  });

  return <ConnectTelegram telegramBot={telegramBot} />;
}

// YouTube
async function YoutubeContent({ userId }: { userId: string }) {
  const youtubeChannel = await prisma.youtubeChannel.findUnique({
    where: {
      userId,
    },
    select: {
      title: true,
    },
  });

  return <ConnectYoutube youtubeChannel={youtubeChannel} />;
}

// Facebook
async function FacebookContent({ userId }: { userId: string }) {
  const facebookPage = await prisma.facebookPage.findUnique({
    where: { userId },
    select: { name: true },
  });

  return <ConnectFacebook facebookPage={facebookPage} />;
}

// Reusable loading skeleton
function ConnectionSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading social account"
      className="flex animate-pulse items-center justify-between rounded-xl border border-card-border bg-card-bg p-6 motion-reduce:animate-none"
    >
      <div className="flex items-center gap-4">
        <div className="size-10 rounded-full bg-gray-500/20" />

        <div className="flex flex-col gap-2">
          <div className="h-4 w-24 rounded bg-gray-500/20" />
          <div className="h-3 w-40 rounded bg-gray-500/20" />
        </div>
      </div>

      <div className="h-9 w-32 rounded-lg bg-gray-500/20" />
    </div>
  );
}
