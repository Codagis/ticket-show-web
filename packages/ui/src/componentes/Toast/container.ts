export function useToast(text: string) {
  return { visivel: text.length > 0 };
}
