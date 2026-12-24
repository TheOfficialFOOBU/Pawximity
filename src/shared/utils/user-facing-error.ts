const networkErrorMessage = 'Unable to connect. Check your internet connection and try again.';

export function getUserFacingErrorMessage(message: string): string {
  return /unknownhostexception|network request failed|aborterror/i.test(message)
    ? networkErrorMessage
    : message;
}
