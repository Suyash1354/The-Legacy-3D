import React from "react";
import Page1 from "./pages/Page1";
import Threejs from "./components/Threejs";
import Loader from "./components/Loader";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

ScrollTrigger.clearScrollMemory("manual");
window.scrollTo(0, 0);

const App = () => (
<main id="scroll-space" className="h-[1500vh]">    
    <div className="fixed inset-0 overflow-hidden">
      <Page1/>
    </div>
    <Threejs />
    <Loader/>
  </main>
);

export default App;