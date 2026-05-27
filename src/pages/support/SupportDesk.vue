<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { CircleHelp, Headphones, MessageSquare, Search, Ticket } from "lucide-vue-next";
import { useAuthStore } from "@/stores/auth";
import { useCommsStore } from "@/stores/comms";

const router = useRouter();
const auth = useAuthStore();
const comms = useCommsStore();
const selectedTicket = ref(null);
const showTicketForm = ref(false);
const submittingTicket = ref(false);
const loadingMessages = ref(false);
const sendingReply = ref(false);
const replyText = ref("");
const replyError = ref("");
const ticketSuccess = ref("");
const ticketError = ref("");
const filterStatus = ref("");
const ticketSearch = ref("");
const messagesEl = ref(null);
let ticketPollTimer = null;

const ticketForm = ref({
  subject: "",
  priority: "medium",
  description: "",
});

const statusTabs = [
  { label: "All", value: "" },
  { label: "Open", value: "open" },
  { label: "In Progress", value: "in_progress" },
  { label: "Waiting", value: "waiting_user" },
  { label: "Escalated", value: "escalated" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
];

const tickets = computed(() => comms.tickets);
const ticketMessages = computed(() =>
  selectedTicket.value ? comms.getTicketMessages(selectedTicket.value) : [],
);

const filteredTickets = computed(() => {
  const query = ticketSearch.value.trim().toLowerCase();
  return tickets.value.filter((ticket) => {
    if (filterStatus.value && ticket.status !== filterStatus.value) return false;
    if (!query) return true;
    return [
      ticket.ticket_id,
      ticket.subject,
      ticket.description,
      ticket.status,
      ticket.assigned_to_name,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });
});

const ticketStats = computed(() => ({
  open: tickets.value.filter((ticket) => ticket.status === "open").length,
  inProgress: tickets.value.filter((ticket) => ticket.status === "in_progress").length,
  waiting: tickets.value.filter((ticket) => ticket.status === "waiting_user").length,
  resolved: tickets.value.filter((ticket) =>
    ["resolved", "closed"].includes(ticket.status),
  ).length,
}));

async function openTicket(ticket) {
  selectedTicket.value = ticket;
  replyText.value = "";
  replyError.value = "";
  if (!ticket.conversation_id) return;

  loadingMessages.value = true;
  try {
    await comms.fetchTicketMessages(ticket);
    await nextTick();
    scrollMessagesToBottom();
  } finally {
    loadingMessages.value = false;
  }
}

function closeTicket() {
  selectedTicket.value = null;
  replyText.value = "";
  replyError.value = "";
}

async function submitTicket() {
  ticketError.value = "";
  ticketSuccess.value = "";
  if (!ticketForm.value.subject || !ticketForm.value.description.trim()) {
    ticketError.value = "Please choose a topic and describe the issue.";
    return;
  }

  submittingTicket.value = true;
  try {
    const ticket = await comms.createTicket({
      subject: ticketForm.value.subject,
      priority: ticketForm.value.priority,
      description: ticketForm.value.description.trim(),
    });
    ticketSuccess.value = `Ticket submitted. Reference ${ticket.ticket_id}.`;
    ticketForm.value = { subject: "", priority: "medium", description: "" };
    setTimeout(() => {
      showTicketForm.value = false;
      ticketSuccess.value = "";
    }, 1500);
  } catch (error) {
    ticketError.value = error.response?.data?.detail || "Failed to submit the ticket.";
  } finally {
    submittingTicket.value = false;
  }
}

async function sendReply() {
  if (!replyText.value.trim() || !selectedTicket.value || sendingReply.value) return;
  replyError.value = "";
  sendingReply.value = true;
  try {
    await comms.replyToTicket(selectedTicket.value, replyText.value);
    replyText.value = "";
    await nextTick();
    scrollMessagesToBottom();
  } catch {
    replyError.value = "Failed to send reply. Please try again.";
  } finally {
    sendingReply.value = false;
  }
}

async function refreshTickets() {
  await comms.fetchTickets();
  if (selectedTicket.value) {
    const freshTicket = tickets.value.find((ticket) => ticket.id === selectedTicket.value.id);
    if (freshTicket) selectedTicket.value = freshTicket;
  }
}

async function handleFcmMessage(event) {
  const data = event.detail?.data || {};
  const eventType = data.event || data.type;
  if (eventType !== "new_message") return;
  await refreshTickets();
  if (
    selectedTicket.value?.conversation_id &&
    String(selectedTicket.value.conversation_id) === String(data.conversation_id)
  ) {
    await comms.fetchTicketMessages(selectedTicket.value);
    await nextTick();
    scrollMessagesToBottom();
  }
}

function scrollMessagesToBottom() {
  if (messagesEl.value) messagesEl.value.scrollTop = messagesEl.value.scrollHeight;
}

const isMyMessage = (message) => message.sender === auth.user?.id;
const statusLabel = (status) =>
  ({
    open: "Open",
    in_progress: "In Progress",
    waiting_user: "Waiting on User",
    escalated: "Escalated",
    resolved: "Resolved",
    closed: "Closed",
  })[status] || status || "Unknown";

const statusClass = (status) =>
  ({
    open: "status-open",
    in_progress: "status-progress",
    waiting_user: "status-waiting",
    escalated: "status-escalated",
    resolved: "status-resolved",
    closed: "status-closed",
  })[status] || "status-closed";

const priorityClass = (priority) =>
  ({
    low: "priority-low",
    medium: "priority-medium",
    high: "priority-high",
    sos: "priority-sos",
  })[priority] || "priority-low";

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const formatTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

onMounted(async () => {
  await Promise.all([refreshTickets(), comms.fetchSupportAvailability()]);
  ticketPollTimer = setInterval(() => {
    if (!document.hidden) refreshTickets();
  }, 15000);
  window.addEventListener("fcm-message", handleFcmMessage);
});

onBeforeUnmount(() => {
  if (ticketPollTimer) clearInterval(ticketPollTimer);
  window.removeEventListener("fcm-message", handleFcmMessage);
});
</script>

<template>
  <div class="support-page">
    <section class="hero">
      <p>Rider Support</p>
      <h1>Tickets, replies, and live support.</h1>
      <span>
        Help articles live in the Help Center. This page is only for real support workflows.
      </span>
    </section>

    <div class="action-grid">
      <button class="action-card" @click="showTicketForm = true">
        <Ticket :size="22" />
        <strong>Open Support Ticket</strong>
        <span>Report a payout, account, delivery, or technical issue.</span>
      </button>
      <button class="action-card" @click="router.push('/support/chat')">
        <MessageSquare :size="22" />
        <strong>Live Chat</strong>
        <span>Continue or start a live support conversation.</span>
      </button>
      <div class="action-card static">
        <Headphones :size="22" />
        <strong>{{ comms.supportAvailability.is_available ? "Support online" : "Support away" }}</strong>
        <span>
          {{ comms.supportAvailability.online_count || 0 }} agent{{
            comms.supportAvailability.online_count === 1 ? "" : "s"
          }}
          currently available.
        </span>
      </div>
    </div>

    <section class="panel ticket-desk">
      <div class="panel-heading">
        <CircleHelp :size="18" />
        <h2>Your Tickets</h2>
      </div>

      <div class="ticket-stats">
        <span><strong>{{ ticketStats.open }}</strong> Open</span>
        <span><strong>{{ ticketStats.inProgress }}</strong> In progress</span>
        <span><strong>{{ ticketStats.waiting }}</strong> Waiting</span>
        <span><strong>{{ ticketStats.resolved }}</strong> Resolved</span>
      </div>

      <div class="ticket-tools">
        <div class="status-tabs">
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            :class="{ active: filterStatus === tab.value }"
            @click="filterStatus = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>
        <label class="ticket-search">
          <Search :size="16" />
          <input v-model="ticketSearch" type="search" placeholder="Search tickets" />
        </label>
      </div>

      <div v-if="comms.loading && !tickets.length" class="empty">Loading tickets...</div>
      <div v-else-if="!filteredTickets.length" class="empty">
        No tickets match the current filters.
      </div>
      <div v-else class="ticket-list">
        <button
          v-for="ticket in filteredTickets"
          :key="ticket.id"
          :class="{ sos: ticket.is_sos }"
          @click="openTicket(ticket)"
        >
          <div class="ticket-topline">
            <strong>{{ ticket.ticket_id }}</strong>
            <span :class="['status-pill', statusClass(ticket.status)]">
              {{ statusLabel(ticket.status) }}
            </span>
            <span :class="['priority-pill', priorityClass(ticket.priority)]">
              {{ ticket.priority || "medium" }}
            </span>
          </div>
          <div class="ticket-subject">{{ ticket.subject }}</div>
          <div class="ticket-meta">
            <span>{{ ticket.assigned_to_name || "Unassigned" }}</span>
            <time>{{ formatDate(ticket.updated_at || ticket.created_at) }}</time>
          </div>
        </button>
      </div>
    </section>

    <div v-if="showTicketForm" class="modal-backdrop" @click.self="showTicketForm = false">
      <section class="ticket-modal">
        <header>
          <div>
            <p>New support ticket</p>
            <h2>Tell support what happened</h2>
          </div>
          <button @click="showTicketForm = false">Close</button>
        </header>

        <div v-if="ticketSuccess" class="feedback success">{{ ticketSuccess }}</div>
        <div v-if="ticketError" class="feedback error">{{ ticketError }}</div>

        <label>
          Topic
          <select v-model="ticketForm.subject">
            <option value="" disabled>Select a topic</option>
            <option>Delivery Issue</option>
            <option>Payout Issue</option>
            <option>Account Verification</option>
            <option>Vehicle or Documents</option>
            <option>Technical Bug</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Priority
          <select v-model="ticketForm.priority">
            <option value="low">Low</option>
            <option value="medium">Standard</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>
          Description
          <textarea
            v-model="ticketForm.description"
            rows="5"
            placeholder="Add the details support will need to act quickly."
          ></textarea>
        </label>
        <button class="primary" :disabled="submittingTicket" @click="submitTicket">
          {{ submittingTicket ? "Submitting..." : "Submit Ticket" }}
        </button>
      </section>
    </div>

    <div v-if="selectedTicket" class="drawer-backdrop" @click.self="closeTicket">
      <aside class="ticket-drawer">
        <header>
          <div>
            <div class="drawer-meta">
              <strong>{{ selectedTicket.ticket_id }}</strong>
              <span :class="['status-pill', statusClass(selectedTicket.status)]">
                {{ statusLabel(selectedTicket.status) }}
              </span>
            </div>
            <h2>{{ selectedTicket.subject }}</h2>
          </div>
          <button @click="closeTicket">Close</button>
        </header>

        <div class="drawer-summary">
          <span>{{ selectedTicket.assigned_to_name || "Unassigned" }}</span>
          <span>{{ formatDate(selectedTicket.created_at) }}</span>
          <span :class="['priority-pill', priorityClass(selectedTicket.priority)]">
            {{ selectedTicket.priority || "medium" }}
          </span>
        </div>

        <section class="drawer-description">
          <p>Your request</p>
          <div>{{ selectedTicket.description }}</div>
        </section>

        <section class="drawer-thread">
          <div class="thread-heading">Correspondence</div>
          <div ref="messagesEl" class="thread-messages">
            <div v-if="loadingMessages" class="empty compact">Loading replies...</div>
            <div v-else-if="!ticketMessages.length" class="empty compact">
              No replies yet. Support responses will appear here.
            </div>
            <article
              v-for="message in ticketMessages"
              :key="message.id"
              :class="['reply', { mine: isMyMessage(message) }]"
            >
              <small>{{ message.sender_name }} - {{ formatTime(message.created_at) }}</small>
              <div>{{ message.body }}</div>
            </article>
          </div>
        </section>

        <footer class="drawer-composer">
          <div
            v-if="selectedTicket.status === 'resolved' || selectedTicket.status === 'closed'"
            class="feedback info"
          >
            This ticket is {{ statusLabel(selectedTicket.status).toLowerCase() }}.
            You can still reply if more context is needed.
          </div>
          <div v-if="replyError" class="feedback error">{{ replyError }}</div>
          <textarea
            v-model="replyText"
            rows="3"
            placeholder="Write a reply to support"
            @keydown.ctrl.enter.prevent="sendReply"
          ></textarea>
          <div>
            <span>Ctrl + Enter to send</span>
            <button :disabled="sendingReply || !replyText.trim()" @click="sendReply">
              {{ sendingReply ? "Sending..." : "Send Reply" }}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.support-page { display: grid; gap: 1.5rem; }
.hero { border-radius: 22px; padding: 1.5rem; background: #0f172a; color: white; }
.hero p { margin: 0 0 .35rem; color: #93c5fd; text-transform: uppercase; letter-spacing: .06em; font-size: .74rem; }
.hero h1 { margin: 0 0 .5rem; }
.hero span { color: #cbd5e1; }
.action-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.action-card { display: grid; gap: .45rem; border: 1px solid #dbeafe; border-radius: 18px; padding: 1.25rem; background: white; color: #0f172a; text-align: left; }
.action-card span, .ticket-meta, .drawer-summary { color: #64748b; }
.panel { border: 1px solid #e2e8f0; border-radius: 20px; padding: 1.25rem; background: white; }
.panel-heading { display: flex; align-items: center; gap: .65rem; margin-bottom: 1rem; }
.panel-heading h2, .ticket-modal h2, .ticket-drawer h2 { margin: 0; }
.ticket-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; margin-bottom: 1rem; }
.ticket-stats span { display: grid; gap: .1rem; border-radius: 14px; padding: .75rem; background: #f8fafc; }
.ticket-tools { display: grid; gap: .75rem; margin-bottom: 1rem; }
.status-tabs { display: flex; flex-wrap: wrap; gap: .4rem; }
.status-tabs button { border: 1px solid #cbd5e1; border-radius: 999px; padding: .35rem .7rem; background: white; color: #475569; }
.status-tabs button.active { border-color: #1d4ed8; background: #dbeafe; color: #1d4ed8; }
.ticket-search { display: flex; align-items: center; gap: .5rem; border: 1px solid #cbd5e1; border-radius: 14px; padding: .7rem .8rem; color: #64748b; }
.ticket-search input { width: 100%; border: 0; outline: 0; }
.ticket-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: .7rem; }
.ticket-list button { display: grid; gap: .45rem; border: 1px solid #e2e8f0; border-radius: 16px; padding: .9rem; background: white; text-align: left; }
.ticket-list button.sos { border-color: #fecaca; background: #fff7f7; }
.ticket-topline, .ticket-meta, .drawer-meta, .drawer-summary { display: flex; align-items: center; gap: .5rem; }
.ticket-meta { justify-content: space-between; font-size: .82rem; }
.status-pill, .priority-pill { border-radius: 999px; padding: .2rem .55rem; font-size: .72rem; font-weight: 700; text-transform: capitalize; }
.status-open { background: #dbeafe; color: #1d4ed8; }
.status-progress { background: #cffafe; color: #0f766e; }
.status-waiting { background: #fef3c7; color: #b45309; }
.status-escalated { background: #fee2e2; color: #b91c1c; }
.status-resolved { background: #dcfce7; color: #15803d; }
.status-closed { background: #e2e8f0; color: #475569; }
.priority-low { background: #f1f5f9; color: #64748b; }
.priority-medium { background: #fef3c7; color: #b45309; }
.priority-high, .priority-sos { background: #fee2e2; color: #b91c1c; }
.empty { border-radius: 16px; padding: 1rem; background: #f8fafc; color: #64748b; }
.modal-backdrop, .drawer-backdrop { position: fixed; inset: 0; z-index: 1200; display: grid; background: rgba(15, 23, 42, .55); }
.modal-backdrop { place-items: center; padding: 1rem; }
.drawer-backdrop { justify-items: end; }
.ticket-modal { display: grid; gap: 1rem; width: min(520px, 100%); border-radius: 22px; padding: 1.25rem; background: white; }
.ticket-modal header, .ticket-drawer header { display: flex; justify-content: space-between; gap: 1rem; }
.ticket-modal header p, .drawer-description p { margin: 0 0 .3rem; color: #64748b; }
.ticket-modal header button, .ticket-drawer header button { border: 0; background: transparent; color: #64748b; }
.ticket-modal label { display: grid; gap: .4rem; }
.ticket-modal select, .ticket-modal textarea, .drawer-composer textarea { width: 100%; border: 1px solid #cbd5e1; border-radius: 12px; padding: .75rem; }
.ticket-modal .primary, .drawer-composer button { border: 0; border-radius: 14px; padding: .8rem 1rem; background: #1d4ed8; color: white; }
.feedback { border-radius: 14px; padding: .75rem; }
.feedback.success { background: #ecfdf5; color: #15803d; }
.feedback.error { background: #fef2f2; color: #b91c1c; }
.feedback.info { background: #eff6ff; color: #1d4ed8; }
.ticket-drawer { display: flex; width: min(620px, 100%); min-height: 100%; flex-direction: column; background: white; box-shadow: -20px 0 45px rgba(15, 23, 42, .18); }
.ticket-drawer header, .drawer-summary, .drawer-description, .thread-heading, .drawer-composer { padding: 1rem 1.25rem; }
.ticket-drawer header { border-bottom: 1px solid #e2e8f0; }
.drawer-summary { flex-wrap: wrap; justify-content: space-between; border-bottom: 1px solid #e2e8f0; background: #f8fafc; font-size: .85rem; }
.drawer-description { border-bottom: 1px solid #e2e8f0; }
.drawer-description div { white-space: pre-wrap; color: #334155; }
.drawer-thread { display: flex; min-height: 0; flex: 1; flex-direction: column; }
.thread-heading { padding-bottom: 0; color: #64748b; font-size: .78rem; font-weight: 700; text-transform: uppercase; }
.thread-messages { display: grid; align-content: start; gap: .85rem; min-height: 0; flex: 1; overflow-y: auto; padding: 1rem 1.25rem; }
.reply { display: grid; justify-items: start; gap: .25rem; }
.reply.mine { justify-items: end; }
.reply small { color: #94a3b8; }
.reply div { max-width: 82%; border-radius: 16px; padding: .7rem .85rem; background: #e2e8f0; color: #0f172a; }
.reply.mine div { background: #1d4ed8; color: white; }
.drawer-composer { display: grid; gap: .75rem; border-top: 1px solid #e2e8f0; }
.drawer-composer div:last-child { display: flex; align-items: center; justify-content: space-between; gap: 1rem; color: #64748b; font-size: .8rem; }
@media (max-width: 900px) {
  .action-grid { grid-template-columns: 1fr; }
  .ticket-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
