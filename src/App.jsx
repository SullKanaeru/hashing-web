import React, { useState } from "react";
import CryptoJS from "crypto-js";
import bcrypt from "bcryptjs";
import { Copy, Check, RefreshCw, ShieldCheck, Lock } from "lucide-react";

const HashingApp = () => {
  // State Management
  const [mode, setMode] = useState("encrypt"); // 'encrypt' or 'verify'
  const [inputText, setInputText] = useState("");
  const [algorithm, setAlgorithm] = useState("MD5");
  const [outputText, setOutputText] = useState("");
  const [hashToVerify, setHashToVerify] = useState(""); // Input hash untuk mode verify
  const [verificationResult, setVerificationResult] = useState(null); // null, 'match', 'mismatch'
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fungsi Hashing (Encrypt)
  const handleGenerateHash = async () => {
    setLoading(true);
    // Simulasi delay sedikit agar terasa prosesnya
    setTimeout(() => {
      let result = "";
      if (algorithm === "MD5") {
        result = CryptoJS.MD5(inputText).toString();
      } else if (algorithm === "SHA-256") {
        result = CryptoJS.SHA256(inputText).toString();
      } else if (algorithm === "BCRYPT") {
        // Bcrypt butuh salt, kita auto-salt 10 rounds
        const salt = bcrypt.genSaltSync(10);
        result = bcrypt.hashSync(inputText, salt);
      }
      setOutputText(result);
      setLoading(false);
    }, 500);
  };

  // Fungsi Verifikasi (Decrypt/Check)
  const handleVerifyHash = () => {
    setLoading(true);
    setTimeout(() => {
      let isValid = false;
      if (algorithm === "MD5") {
        const check = CryptoJS.MD5(inputText).toString();
        isValid = check === hashToVerify;
      } else if (algorithm === "SHA-256") {
        const check = CryptoJS.SHA256(inputText).toString();
        isValid = check === hashToVerify;
      } else if (algorithm === "BCRYPT") {
        // Bcrypt punya fungsi compare khusus
        try {
          isValid = bcrypt.compareSync(inputText, hashToVerify);
        } catch (e) {
          isValid = false;
        }
      }
      setVerificationResult(isValid ? "match" : "mismatch");
      setLoading(false);
    }, 500);
  };

  // Fungsi Copy to Clipboard
  const copyToClipboard = () => {
    if (outputText) {
      navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetForm = () => {
    setInputText("");
    setOutputText("");
    setHashToVerify("");
    setVerificationResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-light text-gray-800 mb-2">
            Protect Your Message
          </h1>
          <p className="text-gray-400 text-sm">Secure Hashing Tool</p>
        </div>

        {/* Tabs: Generate vs Verify */}
        <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
          <button
            onClick={() => {
              setMode("encrypt");
              resetForm();
            }}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2
              ${
                mode === "encrypt"
                  ? "bg-white shadow-sm text-teal-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
          >
            <Lock size={16} /> Generate Hash
          </button>
          <button
            onClick={() => {
              setMode("verify");
              resetForm();
            }}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2
              ${
                mode === "verify"
                  ? "bg-white shadow-sm text-teal-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
          >
            <ShieldCheck size={16} /> Verify / Check
          </button>
        </div>

        {/* Input Section */}
        <div className="space-y-5">
          {/* Plain Text Input */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Plain Text Input
            </label>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Submit your message"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition"
            />
          </div>

          {/* Algorithm Selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Choose Hashing Algorithm
            </label>
            <div className="relative">
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                className="w-full appearance-none bg-white border border-gray-300 rounded-lg px-4 py-3 pr-8 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
              >
                <option value="MD5">MD5</option>
                <option value="SHA-256">SHA-256</option>
                <option value="BCRYPT">BCRYPT (Salted)</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Conditional UI based on Mode */}
          {mode === "encrypt" ? (
            // MODE: ENCRYPT (GENERATE)
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-gray-700 font-medium">
                  Output Hash
                </label>
                {copied && (
                  <span className="text-teal-600 text-xs font-bold animate-pulse">
                    Copied!
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  value={outputText}
                  placeholder="Your hashing message will be displayed here"
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-600 focus:outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="absolute right-3 top-3 text-gray-400 hover:text-teal-700 transition"
                  disabled={!outputText}
                >
                  {copied ? <Check size={20} /> : <Copy size={20} />}
                </button>
              </div>
            </div>
          ) : (
            // MODE: VERIFY (CHECK)
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Paste Hash to Verify
              </label>
              <input
                type="text"
                value={hashToVerify}
                onChange={(e) => setHashToVerify(e.target.value)}
                placeholder="Paste the hash string here..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition mb-4"
              />

              {/* Verification Result Display */}
              {verificationResult && (
                <div
                  className={`p-4 rounded-lg flex items-center gap-3 ${
                    verificationResult === "match"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {verificationResult === "match" ? (
                    <Check size={24} />
                  ) : (
                    <Lock size={24} />
                  )}
                  <span className="font-bold">
                    {verificationResult === "match"
                      ? "Success! The text matches the hash."
                      : "Failed! Hash does not match."}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              onClick={
                mode === "encrypt" ? handleGenerateHash : handleVerifyHash
              }
              disabled={loading || !inputText}
              className="flex-1 bg-[#004d61] hover:bg-[#003847] text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-200 flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <RefreshCw className="animate-spin" size={20} />
              ) : mode === "encrypt" ? (
                "Generate Hash"
              ) : (
                "Verify Hash"
              )}
            </button>

            <button
              onClick={resetForm}
              className="flex-1 bg-white border border-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-50 transition-all duration-200"
            >
              Reset Form
            </button>
          </div>
        </div>
      </div>

      {/* Footer / Explanation for Student */}
      <div className="fixed bottom-4 text-center w-full text-gray-400 text-xs">
        React Hashing Demo •{" "}
        {mode === "verify"
          ? "Note: Hashing is one-way. We verify by re-hashing the input."
          : "MD5 / SHA-256 / Bcrypt"}
      </div>
    </div>
  );
};

export default HashingApp;
