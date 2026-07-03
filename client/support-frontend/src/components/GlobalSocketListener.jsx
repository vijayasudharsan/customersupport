import { useEffect } from 'react';
import socket, { registerUserSocket } from '../utils/socket';
import { showToast } from '../utils/toastEmitter';

const GlobalSocketListener = () => {
  useEffect(() => {
    const userId   = sessionStorage.getItem('userId');
    const userRole = sessionStorage.getItem('userRole');

    if (!userId) return;

    // -------------------------------------------------------
    // 1. Register this user with the server immediately AND
    //    re-register every time the socket reconnects so the
    //    server's connectedUsers map is always up-to-date.
    // -------------------------------------------------------
    registerUserSocket(userId);
    const handleReconnect = () => registerUserSocket(userId);
    socket.on('reconnect', handleReconnect);

    // Request browser notification permission on first visit
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // ==========================================
    // 2. NEW REPLY NOTIFICATION (all roles)
    //    Shows an in-app toast whenever someone
    //    sends a reply in a ticket you're involved in.
    // ==========================================
    const handleNewReply = ({ ticketTitle, senderRole, message }) => {
      const senderLabel = {
        Agent:         'Support Agent',
        Admin:         'Admin',
        Company_Owner: 'Company Owner',
        Customer:      'Customer',
      }[senderRole] || senderRole;

      showToast(
        `"${message.length > 80 ? message.slice(0, 77) + '…' : message}"`,
        'info',
        `💬 ${senderLabel} replied on: ${ticketTitle}`,
        senderRole   // ← pass senderRole so the badge icon renders correctly
      );
    };

    socket.on('new_reply', handleNewReply);

    // ==========================================
    // 3. AGENT / ADMIN NOTIFICATIONS
    // ==========================================
    const handleTicketAssigned = (ticket) => {
      showToast(
        `Ticket #${ticket._id.substring(ticket._id.length - 6)}: ${ticket.title}`,
        'success',
        '🎯 Ticket Assigned to You',
        userRole
      );
      if (Notification.permission === 'granted') {
        new Notification('Ticket Assigned', {
          body: `You have been assigned to Ticket #${ticket._id.substring(ticket._id.length - 6)}: ${ticket.title}`
        });
      }
    };

    const handleNewTicketStaff = (ticket) => {
      showToast(
        `#${ticket._id.substring(ticket._id.length - 6)}: ${ticket.title}`,
        'info',
        '🆕 New Ticket Submitted',
        userRole
      );
      if (Notification.permission === 'granted') {
        new Notification('New Ticket Created', {
          body: `A customer just submitted Ticket #${ticket._id.substring(ticket._id.length - 6)}`
        });
      }
    };

    if (userRole === 'Agent' || userRole === 'Admin') {
      socket.on('ticket_assigned', handleTicketAssigned);
      socket.on('new_ticket_created', handleNewTicketStaff);
    }

    // ==========================================
    // 4. COMPANY OWNER NOTIFICATIONS
    // ==========================================
    const handleNewTicketOwner = (ticket) => {
      showToast(
        `#${ticket._id.substring(ticket._id.length - 6)}: ${ticket.title}`,
        'info',
        '🆕 New Ticket in Your Workspace',
        userRole
      );
      if (Notification.permission === 'granted') {
        new Notification('New Ticket Alert', {
          body: `Ticket #${ticket._id.substring(ticket._id.length - 6)} has been created in your workspace.`
        });
      }
    };

    const handleTicketUrgent = (ticket) => {
      showToast(
        `Ticket #${ticket._id.substring(ticket._id.length - 6)}: ${ticket.title} needs immediate attention!`,
        'error',
        '🚨 URGENT Ticket Escalated',
        userRole
      );
      if (Notification.permission === 'granted') {
        new Notification('🚨 URGENT TICKET 🚨', {
          body: `Ticket #${ticket._id.substring(ticket._id.length - 6)} has been escalated to Urgent priority!`
        });
      }
    };

    if (userRole === 'Company_Owner') {
      socket.on('new_ticket_created', handleNewTicketOwner);
      socket.on('ticket_urgent',      handleTicketUrgent);
    }

    // ==========================================
    // 5. CUSTOMER NOTIFICATIONS
    // ==========================================
    const handleTicketResolved = (ticket) => {
      showToast(
        `Your ticket "${ticket.title}" has been resolved. Click to close it.`,
        'success',
        '✅ Ticket Resolved',
        userRole
      );
      if (Notification.permission === 'granted') {
        new Notification('Ticket Resolved', {
          body: `Your ticket "${ticket.title}" has been marked as resolved.`
        });
      }
    };

    if (userRole === 'Customer') {
      socket.on('ticket_resolved', handleTicketResolved);
    }

    // ==========================================
    // CLEANUP — remove every listener we added
    // ==========================================
    return () => {
      socket.off('reconnect',        handleReconnect);
      socket.off('new_reply',        handleNewReply);
      socket.off('ticket_assigned',  handleTicketAssigned);
      socket.off('new_ticket_created', handleNewTicketStaff);
      socket.off('new_ticket_created', handleNewTicketOwner);
      socket.off('ticket_urgent',    handleTicketUrgent);
      socket.off('ticket_resolved',  handleTicketResolved);
    };
  }, []);

  return null;
};

export default GlobalSocketListener;