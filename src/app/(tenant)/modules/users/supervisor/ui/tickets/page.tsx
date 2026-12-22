"use client";

import { useState } from "react";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "@/app/(tenant)/modules/users/supervisor/components/supervisorHeader";
import ReceivedTicketsContent from "./received-tickets/ReceivedTicketsContent";
import RaiseTicketsContent from "./raise-tickets/RaiseTicketsContent";

type TicketTab = "received" | "raised";

export default function SupervisorTicketsPage() {
  const [activeTab, setActiveTab] = useState<TicketTab>("received");
  const [showRaiseTicket, setShowRaiseTicket] = useState(false);
  const ticketAccess = {
    actorRole: "SUPERVISOR",
    tokenStorageKey: "SupervisorAuthToken",
  };

  return (
    <BaseLayout3>
      <SupervisorHeader
        currentSection="Tickets"
        onRaiseTicket={activeTab === "raised" ? () => setShowRaiseTicket(true) : undefined}
      />
      <div className="flex flex-col space-y-6 md:py-3">
        <nav className="flex items-center gap-5 border-b px-3 border-[#DDE3EF] dark:border-[#414141]" aria-label="Ticket views">
          {([
            ["received", "Received Tickets"],
            ["raised", "Raised Tickets"],
          ] as const).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              aria-current={activeTab === tab ? "page" : undefined}
              className={`relative pb-2 text-[15px] font-medium transition-colors ${
                activeTab === tab
                  ? "text-[#576CBC]"
                  : "text-[#657086] hover:text-[#576CBC] dark:text-[#B5B5B5]"
              }`}
            >
              {label}
              {activeTab === tab && (
                <span className="absolute inset-x-0 bottom-0 h-[4px] rounded-full bg-[#576CBC]" />
              )}
            </button>
          ))}
        </nav>
        {activeTab === "received" ? (
          <ReceivedTicketsContent {...ticketAccess} />
        ) : (
          <RaiseTicketsContent
            {...ticketAccess}
            showRaiseTicket={showRaiseTicket}
            onCloseRaiseTicket={() => setShowRaiseTicket(false)}
          />
        )}
      </div>
    </BaseLayout3>
  );
}
