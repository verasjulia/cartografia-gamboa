import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";

import store from "../store";
import App from "../components/App";

it("renders the corner buttons: Centralizar and the languages PT / ENG", () => {
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );

  expect(screen.getByText("Centralizar")).toBeTruthy();
  expect(screen.getByText("PT")).toBeTruthy();
  expect(screen.getByText("ENG")).toBeTruthy();
});
