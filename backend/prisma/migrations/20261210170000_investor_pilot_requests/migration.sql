CREATE TABLE "InvestorPilotRequest" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "providerMessageId" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InvestorPilotRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "InvestorPilotRequest_requestId_key" ON "InvestorPilotRequest"("requestId");
CREATE INDEX "InvestorPilotRequest_email_idx" ON "InvestorPilotRequest"("email");
