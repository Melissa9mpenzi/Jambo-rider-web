import { useCommsStore } from "@/stores/comms";

export function useGlobalFCM() {
  function handleFcmMessage(e) {
    const data = e.detail?.data || {};
    const event = data.event || data.type;

    if (!event) return;

    switch (event) {
      case "new_message": {
        const comms = useCommsStore();
        if (data.conversation_id) {
          comms.bumpConversation(data.conversation_id, {
            id: data.message_id,
            body: data.body_preview || "New message",
            created_at: new Date().toISOString(),
            sender_name: data.sender_name || "Support",
          });
        }
        break;
      }
      case "new_conversation": {
        useCommsStore().fetchConversations();
        break;
      }
      case "notification":
      case "announcement": {
        window.dispatchEvent(
          new CustomEvent("rider-notifications-refresh", { detail: data }),
        );
        break;
      }
      default:
        break;
    }
  }

  function startListening() {
    window.addEventListener("fcm-message", handleFcmMessage);
  }

  function stopListening() {
    window.removeEventListener("fcm-message", handleFcmMessage);
  }

  return { startListening, stopListening };
}
