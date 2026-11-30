import "../scss/main.scss";
import { Component } from "react";
import Layout from "./Layout";
import PasswordGate from "./PasswordGate";
import config from "../../config";
import copy from "../common/data/copy.json";

class App extends Component {
  render() {
    // the platform only loads after the password screen (config.js SENHA_HASH)
    return (
      <PasswordGate
        hash={config.SENHA_HASH}
        title={copy["pt-BR"].topbar.title}
        subtitle={copy["en-US"].topbar.title}
      >
        <Layout />
      </PasswordGate>
    );
  }
}

export default App;
