import React, { useEffect, useRef, useState } from "react";

import { PLUGIN_ID, SECRET_KEY, EDITOR_URL, EMAIL_ID, USER_ID } from "./creds";

const StripoEditor = () => {
  const [isDesktopView, setIsDesktopView] = useState(true);
  const [isCodeEditorActive, setIsCodeEditorActive] = useState(false);
  const [isHistoryActive, setIsHistoryActive] = useState(false);
  const editorContainerRef = useRef(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    loadStripoEditor();
  }, []);

  const loadStripoEditor = () => {
    const script = document.createElement("script");
    script.id = "UiEditorScript";
    script.src = EDITOR_URL;
    script.type = "module";
    script.onload = initializeEditor;
    document.body.appendChild(script);

    return script;
  };

  const initializeEditor = () => {
    loadDemoTemplate((template) => {
      runEditor(template);
    });
  };

  const runEditor = (template) => {
    window.UIEditor.initEditor(editorContainerRef.current, {
      html: template.html,
      css: template.css,
      metadata: {
        emailId: EMAIL_ID,
      },
      locale: "en",
      onTokenRefreshRequest: (callback) => {
        request(
          "POST",
          "https://plugins.stripo.email/api/v1/auth",
          JSON.stringify({
            pluginId: PLUGIN_ID,
            secretKey: SECRET_KEY,
            userId: USER_ID,
            role: "admin",
          }),
          (data) => {
            callback(JSON.parse(data).token);
          }
        );
      },
      codeEditorButtonSelector: "#codeEditor",
      undoButtonSelector: "#undoButton",
      redoButtonSelector: "#redoButton",
      versionHistoryButtonSelector: "#versionHistoryButton",
      mobileViewButtonSelector: "#mobileViewButton",
      desktopViewButtonSelector: "#desktopViewButton",
      ignoreClickOutsideSelectors: ["#externalMergeTags"],
      conditionsEnabled: true,
      onSaveCompleted: (error) => {
        console.log("onSaveCompleted", error);
        if (!error) {
          // saveCurrentTemplate();
        }
      },
      onTemplateLoaded: () => {
        // setupSaveHandler();
      },
      onEvent: (type, params) => {
        console.log("onEvent", type, params);
      },
    });
  };

  const request = (method, url, data, callback) => {
    const req = new XMLHttpRequest();
    req.onreadystatechange = () => {
      if (req.readyState === 4 && req.status === 200) {
        callback(req.responseText);
      } else if (req.readyState === 4 && req.status !== 200) {
        console.error(
          "Cannot complete request. Check PLUGIN_ID and SECRET_KEY"
        );
      }
    };
    req.open(method, url, true);
    if (method !== "GET") {
      req.setRequestHeader("content-type", "application/json");
    }
    req.send(data);
  };

  const loadDemoTemplate = (callback) => {
    // Placeholder template
    const template = {
      html: "<html><body>Your template HTML</body></html>",
      css: "",
    };
    callback(template);
  };

  return (
    <div
      style={{
        minWidth: "1200px",
        height: "100vh",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif',
      }}
    >
      <div
        style={{
          background: "linear-gradient(to right, #ffffff, #fafafa)",
          padding: "12px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
          borderBottom: "1px solid #e1e1e1",
          height: "65px",
        }}
      >
        <div style={{ fontSize: "18px", fontWeight: 600, color: "#6b6b6b" }}>
          Stripo Plugin
        </div>

        <div
          style={{
            display: "flex",
            gap: "1px",
            background: "#e1e1e1",
            borderRadius: "8px",
            padding: "1px",
          }}
        >
          <button id="undoButton" style={buttonGroupStyle}>
            Undo
          </button>
          <button
            id="versionHistoryButton"
            onClick={() => setIsHistoryActive(!isHistoryActive)}
            style={{
              ...buttonGroupStyle,
              ...(isHistoryActive ? activeButtonGroupStyle : {}),
            }}
          >
            History
          </button>
          <button id="redoButton" style={buttonGroupStyle}>
            Redo
          </button>
        </div>

        <button
          id="codeEditor"
          onClick={() => setIsCodeEditorActive(!isCodeEditorActive)}
          style={{
            ...controlButtonStyle,
            ...(isCodeEditorActive ? activeControlButtonStyle : {}),
          }}
        >
          Code editor
        </button>

        <div
          style={{
            display: "flex",
            gap: "1px",
            background: "#e1e1e1",
            borderRadius: "8px",
            padding: "1px",
          }}
        >
          <button
            id="desktopViewButton"
            onClick={() => setIsDesktopView(true)}
            style={{
              ...buttonGroupStyle,
              ...(isDesktopView ? activeButtonGroupStyle : {}),
            }}
          >
            Desktop
          </button>
          <button
            id="mobileViewButton"
            onClick={() => setIsDesktopView(false)}
            style={{
              ...buttonGroupStyle,
              ...(!isDesktopView ? activeButtonGroupStyle : {}),
            }}
          >
            Mobile
          </button>
        </div>

        <button id="saveTemplate" style={controlButtonStyle}>
          Save
        </button>
      </div>

      <div
        style={{
          backgroundColor: "#fef3c7",
          borderBottom: "1px solid #f59e0b",
          padding: "8px 24px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: "13px",
            color: "#92400e",
            fontWeight: 500,
          }}
        >
          <span style={{ fontWeight: 700, color: "#d97706" }}>
            ⚠️ Please be advised:
          </span>{" "}
          The header shown above is not part of the plugin. It is intended
          solely for demonstration purposes and can be implemented independently
          in any desired way.
        </p>
      </div>

      <div
        ref={editorContainerRef}
        id="stripoEditorContainer"
        style={{
          height: "calc(100vh - 103px)",
          backgroundColor: "#f5f5f7",
        }}
      />
    </div>
  );
};

const controlButtonStyle = {
  background: "#ffffff",
  border: "1px solid #e1e1e1",
  borderRadius: "8px",
  padding: "8px 16px",
  fontSize: "14px",
  fontWeight: 500,
  color: "#4a4a4a",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const activeControlButtonStyle = {
  background: "#34c759",
  borderColor: "#34c759",
  color: "white",
};

const buttonGroupStyle = {
  background: "#ffffff",
  border: "none",
  padding: "8px 16px",
  fontSize: "14px",
  fontWeight: 500,
  color: "#6b6b6b",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const activeButtonGroupStyle = {
  background: "#34c759",
  color: "white",
};

export default StripoEditor;
