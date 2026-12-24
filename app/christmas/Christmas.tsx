"use client";
import { useEffect, useState, type ComponentType } from "react";
import { active, season } from "./config";
import "./scene.css";

export default function Christmas() {
  const [Scene, setScene] = useState<ComponentType | null>(null);
  useEffect(() => {
    let mounted = true;
    const slot = document.getElementById("hf-season");
    if (active(season, location.search)) {
      import("./Scene")
        .then(({ default: Component }) => {
          if (mounted) setScene(() => Component);
        })
        .catch(() => slot?.removeAttribute("data-size"));
    }
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <div id="hf-season" suppressHydrationWarning>
      <script
        dangerouslySetInnerHTML={{
          __html: `if ((${active.toString()})(${JSON.stringify(season)},location.search)){
      var hfSlot=document.getElementById('hf-season');hfSlot.dataset.size='full';
      try{if(localStorage.getItem('hf-off')==='1')hfSlot.dataset.size='small'}catch{}
    }`,
        }}
      />
      {Scene && <Scene />}
    </div>
  );
}
