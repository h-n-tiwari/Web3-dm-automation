-- CreateEnum
CREATE TYPE "FacebookMessageStatus" AS ENUM ('CLAIMED', 'SENT', 'FAILED', 'SKIPPED');

-- CreateTable
CREATE TABLE "FacebookMessageReceipt" (
    "pageId" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "status" "FacebookMessageStatus" NOT NULL DEFAULT 'CLAIMED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FacebookMessageReceipt_pkey" PRIMARY KEY ("pageId","messageId")
);

-- AddForeignKey
ALTER TABLE "FacebookMessageReceipt" ADD CONSTRAINT "FacebookMessageReceipt_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "FacebookPage"("pageId") ON DELETE CASCADE ON UPDATE CASCADE;
