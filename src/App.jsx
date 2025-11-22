import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { handleGreet, handleSample } from "./handlers";
import "./App.css";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  // ...existing code...

  return (
    <main className="container">
      <h1>Welcome to Tauri + React</h1>
      <p>Click on the Tauri, Vite, and React logos to learn more.</p>
      <button type="button" onClick={() => handleSample()}>Greet</button>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          handleGreet(name, setGreetMsg);
        }}
      >
        <input
          id="greet-input"
          onChange={(e) => setName(e.currentTarget.value)}
          placeholder="Enter a name..."
        />
        <button type="submit">Greet</button>
      </form>
      <p>{greetMsg}</p>
    </main>
  );
}

export default App;
