import { useEffect, useRef } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import {
  registerForPushNotificationsAsync,
  addNotificationResponseReceivedListener,
} from '@/lib/notifications';
import { useTemplatesStore } from '@/store/templatesStore';
import { useNotesStore } from '@/store/notesStore';

export default function RootLayout() {
  useFrameworkReady();
  const router = useRouter();
  const notificationListener = useRef<any>(null);
  const responseListener = useRef<any>(null);
  const { getTemplateById } = useTemplatesStore();
  const { createNote } = useNotesStore();

  useEffect(() => {
    registerForPushNotificationsAsync();

    responseListener.current = addNotificationResponseReceivedListener(
      async (response) => {
        const templateId = response.notification.request.content.data
          ?.templateId as string;
        if (templateId) {
          const template = getTemplateById(templateId);
          if (template) {
            const note = await createNote({
              title: template.name,
              content: template.content,
              template_id: template.id,
              category_id: template.category_id,
              completed: false,
              scheduled_for: new Date().toISOString(),
            });
            router.push(`/note-edit?id=${note.id}`);
          }
        }
      }
    );

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="template-edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="note-edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
