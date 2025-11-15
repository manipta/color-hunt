
import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { motion } from "framer-motion";

export default function AIHuntApp() {
  const [joinCode, setJoinCode] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [roomJoined, setRoomJoined] = useState(false);

  const generateCode = () => {
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();
    setGeneratedCode(code);
  };

  const joinRoom = () => {
    if (joinCode.length === 5) setRoomJoined(true);
  };

  // original component continues
  const [selectedColor, setSelectedColor] = useState(null);
  const [image, setImage] = useState(null);
  const [results, setResults] = useState([]);

  // Simple similarity check (placeholder)
  const colorSimilarity = (target, detected) => {
    if (!target || !detected) return false;
    const diff = Math.abs(target.r - detected.r) + Math.abs(target.g - detected.g) + Math.abs(target.b - detected.b);
    return diff < 120; // tolerance
  };

  // Extract average color
  const analyzeImage = (file) => {
    return new Promise((resolve, reject) => {
      try {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        img.crossOrigin = "Anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

          let r = 0, g = 0, b = 0;
          const count = data.length / 4;

          for (let i = 0; i < data.length; i += 4) {
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
          }

          resolve({ r: r / count, g: g / count, b: b / count });
        };
        img.onerror = (e) => reject(e);
      } catch (err) {
        reject(err);
      }
    });
  };

  const predefinedColors = [
    { name: "Red", r: 255, g: 0, b: 0 },
    { name: "Green", r: 0, g: 255, b: 0 },
    { name: "Blue", r: 0, g: 0, b: 255 },
    { name: "Yellow", r: 255, g: 255, b: 0 }
  ];

  const handleImageUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setImage(URL.createObjectURL(file));
    try {
      const avg = await analyzeImage(file);
      const match = colorSimilarity(selectedColor, avg);

      setResults((prev) => [
        ...prev,
        {
          target: selectedColor ? selectedColor.name : "---",
          image: URL.createObjectURL(file),
          avg,
          success: match
        }
      ]);
    } catch (err) {
      console.error("Image analysis failed", err);
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-center">AI Color Hunt</h1>

      {/* Join/Create Room */}
      {!roomJoined && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h2 className="font-semibold">Join or Create Game Room</h2>

            <div className="space-y-3">
              <Button onClick={generateCode} className="w-full">Create Code</Button>
              {generatedCode && (
                <p className="text-center font-bold text-lg">Your Code: {generatedCode}</p>
              )}

              <input
                className="border p-2 w-full rounded-lg"
                placeholder="Enter Join Code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              />
              <Button onClick={joinRoom} className="w-full">Join Room</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {roomJoined && (
        <>
          {/* Select Color */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <h2 className="font-semibold">Choose a Color</h2>
              <div className="grid grid-cols-4 gap-2">
                {predefinedColors.map((c) => (
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    key={c.name}
                    onClick={() => setSelectedColor(c)}
                    className={`p-4 rounded-xl cursor-pointer border ${
                      selectedColor?.name === c.name ? "border-black" : "border-gray-300"
                    }`}
                    style={{ backgroundColor: `rgb(${c.r}, ${c.g}, ${c.b})` }}
                  ></motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upload */}
          {selectedColor && (
            <div className="space-y-3">
              <label className="font-medium">Upload an image containing {selectedColor.name}</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} />
            </div>
          )}

          {/* Results */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <h2 className="font-semibold">Submitted Results</h2>
              <div className="space-y-4">
                {results.map((r, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <img src={r.image} alt="pic" className="w-20 h-20 object-cover rounded-xl" />
                    <div>
                      <p className="text-sm">Target: {r.target}</p>
                      <p className="text-sm">Avg: {Math.round(r.avg.r)}, {Math.round(r.avg.g)}, {Math.round(r.avg.b)}</p>
                      <p className={`font-bold ${r.success ? "text-green-600" : "text-red-600"}`}>
                        {r.success ? "Matched!" : "Not matched"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
