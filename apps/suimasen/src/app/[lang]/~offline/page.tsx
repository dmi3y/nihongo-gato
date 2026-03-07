import { Title, Text, Container } from '@mantine/core';

export default function OfflinePage() {
  return (
    <Container size="sm" py="xl">
      <Title order={1}>You are offline</Title>
      <Text mt="md" c="dimmed">
        Please check your internet connection and try again.
      </Text>
    </Container>
  );
}
