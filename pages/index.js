import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [captions, setCaptions] = useState([]);
  const [selectedCaption, setSelectedCaption] = useState("");
  const canvasRef = useRef(null);
  const imgRef = useRef(new Image());

  useEffect(() => {
    imgRef.current.src = "/templates/drake.jpg"; // example template
    imgRef.current.onload = () => drawMeme();
  }, []);

  const drawMeme = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(imgRef.current, 0, 0, 500, 500);

    if (selectedCaption) {
      ctx.font = "30px Impact";
      ctx.fillStyle = "white";
      ctx.strokeStyle = "black";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeText(selectedCaption.toUpperCase(), 250, 480);
      ctx.fillText(selectedCaption.toUpperCase(), 250, 480);
    }
  };

  const handleSTT = () => {
    const recognition = new webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (e) => {
      const spokenText = e.results[0][0].transcript;
      setTranscript(spokenText);
    };
    recognition.start();
  };

  const getCaptions = async () => {
    const res = await fetch("/api/captions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript })
    });
    const data = await res.json();
    setCaptions(data.captions);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-4">🎙 MemeMic</h1>
      <button onClick={handleSTT} className="bg-blue-600 px-4 py-2 rounded mb-2">
        Record Voice
      </button>
      <p>{transcript || "Speak something funny..."}</p>
      <button onClick={getCaptions} className="bg-green-600 px-4 py-2 rounded mb-4">
        Get Captions
      </button>
      <div className="flex gap-2 mb-4">
        {captions.map((cap, i) => (
          <button
            key={i}
            onClick={() => { setSelectedCaption(cap.caption); drawMeme(); }}
            className="bg-gray-700 px-2 py-1 rounded text-sm"
          >
            {cap.tone}: {cap.caption}
          </button>
        ))}
      </div>
      <canvas ref={canvasRef} width={500} height={500} className="bg-black"></canvas>
    </div>
  );
}
