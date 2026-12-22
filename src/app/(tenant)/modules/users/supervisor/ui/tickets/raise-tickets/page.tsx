"use client";

import RaiseTicketsContent from "./RaiseTicketsContent";

export default function RaiseTicketsPage() {
    return (
        <RaiseTicketsContent
            showRaiseTicket={false}
            onCloseRaiseTicket={() => undefined}
        />
    );
}
