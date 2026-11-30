import { AllmorrowFooter } from "./allmorrow-footer";

export function Footer() {
  return (
    <AllmorrowFooter groups={[
      {
        title: "Customers",
        links: [
          ["Book a professional", "/bookings/new"],
          ["Support", "/support"]
        ]
      },
      {
        title: "Work",
        links: [
          ["Join aWork", "/join/artisan"],
          ["aWork Pro", "/artisan/pro"],
          ["Training", "/training"]
        ]
      },
      {
        title: "aWork",
        links: [
          ["About", "/about"],
          ["Privacy", "/legal/privacy"],
          ["Terms", "/legal/terms"]
        ]
      }
    ]}/>
  );
}
