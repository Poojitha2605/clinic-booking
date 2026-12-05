import { useEffect, useState } from "react";
import { api } from "./api.js";

const format = (time) => new Date(time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0); // changes after each action to reload lists

  async function run(action, success) {
    try {
      await action();
      setMessage(success);
    } catch (error) {
      setMessage(error.message);
    }
    setVersion((v) => v + 1);
  }

  function logout() {
    localStorage.removeItem("user");
    setUser(null);
    setMessage("");
  }

  return (
    <main>
      <h1>Clinic Booking</h1>
      {message && <p className="message">{message}</p>}
      {!user ? (
        <Auth run={run} setUser={setUser} />
      ) : (
        <>
          <p>Hello, {user.name} <button onClick={logout}>Log out</button></p>
          {user.role === "patient" ? <Book run={run} version={version} /> : <AddSlot run={run} />}
          <Appointments run={run} version={version} role={user.role} />
        </>
      )}
    </main>
  );
}

function Auth({ run, setUser }) {
  const [isSignup, setIsSignup] = useState(false);

  function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => {
      if (isSignup) await api("/auth/signup", { method: "POST", body });
      const user = await api("/auth/login", { method: "POST", body });
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);
    }, "Welcome!");
  }

  return (
    <form onSubmit={submit}>
      <h2>{isSignup ? "Sign up" : "Log in"}</h2>
      {isSignup && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={8} required />
      <button>{isSignup ? "Create account" : "Log in"}</button>
      <button type="button" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "I have an account" : "New patient? Sign up"}
      </button>
    </form>
  );
}

function Book({ run, version }) {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    api("/doctors").then(setDoctors).catch(console.error);
  }, []);

  useEffect(() => {
    if (!doctorId) return setSlots([]);
    api(`/doctors/${doctorId}/slots`).then(setSlots).catch(console.error);
  }, [doctorId, version]);

  return (
    <section>
      <h2>Book an appointment</h2>
      <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
        <option value="">Choose a doctor</option>
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>
        ))}
      </select>
      {doctorId && slots.length === 0 && <p>No free slots.</p>}
      {slots.map((s) => (
        <button key={s.id} onClick={() => run(() => api("/appointments", { method: "POST", body: { slotId: s.id } }), "Booked!")}>
          {format(s.start_time)}
        </button>
      ))}
    </section>
  );
}

function AddSlot({ run }) {
  function submit(e) {
    e.preventDefault();
    const startTime = new Date(e.target.time.value).toISOString();
    run(() => api("/slots", { method: "POST", body: { startTime } }), "Slot added");
  }

  return (
    <form onSubmit={submit}>
      <h2>Add a free slot</h2>
      <input name="time" type="datetime-local" required />
      <button>Add slot</button>
    </form>
  );
}

function Appointments({ run, version, role }) {
  const [list, setList] = useState([]);

  useEffect(() => {
    api("/appointments").then(setList).catch(console.error);
  }, [version]);

  return (
    <section>
      <h2>My appointments</h2>
      {list.length === 0 && <p>None yet.</p>}
      {list.map((a) => (
        <p key={a.id}>
          {format(a.start_time)}, {role === "patient" ? a.doctor : a.patient}: {a.status}{" "}
          {role === "patient" && a.status === "booked" && (
            <button onClick={() => run(() => api(`/appointments/${a.id}/cancel`, { method: "PATCH" }), "Cancelled")}>
              Cancel
            </button>
          )}
        </p>
      ))}
    </section>
  );
}