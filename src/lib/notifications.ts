import { supabase } from "./supabase";

export type Notification = {
  id: string;
  candidate_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export async function getNotifications(
  candidateId: string
): Promise<Notification[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("candidate_id", candidateId)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error("Error loading notifications:", error);
    throw error;
  }

  return (data as Notification[]) || [];
}

export async function markNotificationAsRead(
  notificationId: string
) {
  const { error } = await supabase
    .from("notifications")
    .update({
      is_read: true,
    })
    .eq("id", notificationId);

  if (error) {
    console.error(
      "Error marking notification as read:",
      error
    );

    throw error;
  }
}

export async function markAllNotificationsAsRead(
  candidateId: string
) {
  const { error } = await supabase
    .from("notifications")
    .update({
      is_read: true,
    })
    .eq("candidate_id", candidateId)
    .eq("is_read", false);

  if (error) {
    console.error(
      "Error marking notifications as read:",
      error
    );

    throw error;
  }
}

export async function createNotification(
  candidateId: string,
  title: string,
  message: string
) {
  const { data, error } = await supabase
    .from("notifications")
    .insert({
      candidate_id: candidateId,
      title,
      message,
      is_read: false,
    })
    .select()
    .single();

  if (error) {
    console.error(
      "Error creating notification:",
      error
    );

    throw error;
  }

  return data as Notification;
}