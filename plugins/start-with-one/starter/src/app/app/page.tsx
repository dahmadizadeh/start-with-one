import config from "@/app.config";
import { DeleteForm } from "@/components/Forms";
import { AppFrame } from "@/components/Frame";
import { mustBePerson } from "@/lib/person";

export const metadata = { title: "Home" };

/** Build the product here. */
export default async function App() {
  const person = await mustBePerson();
  return (
    <AppFrame person={person}>
      <h1>Hello {person.name}</h1>
      <section className="card">
        <h2>{config.name} starts here.</h2>
        <p>Tell Claude the one thing this page should do for one person.</p>
      </section>
      <DeleteForm />
    </AppFrame>
  );
}
