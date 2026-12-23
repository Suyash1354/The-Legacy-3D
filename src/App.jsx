import React from "react";
import Page1 from "./pages/Page1";
import Page2 from "./pages/Page2";
import Page3 from "./pages/Page3";
import Threejs from "./components/threejs";

const App = () => {
  return (
    <div className="w-full relative">
      <Threejs />
      <Page1 />
      <Page2 />
      <Page3 />
    </div>
  );
};

export default App;
