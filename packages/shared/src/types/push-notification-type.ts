export interface PushNotificationType {
  title: string;
  body: string;
  icon: string;
  data: {
    url: string;
    unread: number;
    onActionClick: {
      default: {
        operation: 'navigateLastFocusedOrOpen';
        url: string;
      };
    };
  };
}
