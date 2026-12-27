/** Stack'teki ekranların aldığı parametreler. */
export type RootStackParamList = {
  Tabs: undefined;
  Auth: undefined;
  GameDetail: {
    appId: string;
    /** `reviews` ise sayfa yorumlar bölümüne kaydırılır. */
    focus?: string;
    /** Vurgulanacak yorumun kimliği. */
    reviewId?: string;
  };
  Profile: { uid: string };
};
