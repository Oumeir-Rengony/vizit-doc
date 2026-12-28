export function PhoneLink({ phone }: { phone: string }) {
  if (phone === "") return null;

  return (
    <a
      href={`tel:${phone}`}
      className="whitespace-nowrap text-primary underline underline-offset-4 hover:decoration-2"
    >
      {phone}
    </a>
  );
}
