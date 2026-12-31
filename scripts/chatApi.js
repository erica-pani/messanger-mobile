import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

export const BASE_URL = "http://192.168.178.68:8080";
export const TOKEN_KEY = "auth_token";
let stompClient;

let chatCache = [];
//let activeGroup;

export async function loadMe() {
  const url = `${BASE_URL}/user/me`;

  try {
    const me = await fetchData(url, "GET", null);

    if (!me || typeof me !== "object") {
      console.log("loadMe: keine gültigen Benutzerdaten erhalten");
      return null;
    }

    const uidValue = me.uid ?? me.id;
    if (uidValue !== undefined && uidValue !== null) {
      await AsyncStorage.setItem("uid", String(uidValue));
    }

    if (me.username) {
      await AsyncStorage.setItem("username", String(me.username));
    }

    return me;
  } catch (error) {
    console.log("Fehler in loadMe:", error);
    return null;
  }
}

export async function connectWebSocket(onNewMessageReceived) {
  if (stompClient && stompClient.active) {
    return;
  }

  console.log("Noch nicht verbunden");
  const token = await SecureStore.getItemAsync(TOKEN_KEY);

  stompClient = new Client({
    webSocketFactory: () => new SockJS(`${BASE_URL}/ws`),

    connectHeaders: {
      Authorization:`Bearer ${token}`,
    },

    reconnectDelay: 5000,
    debug: (str) => {
      console.log(str);
    },

    onConnect: async () => {
      console.log("Globaler WebSocket verbunden!");

      try {
        const groups = await fetchGroups();
        if (groups) {
          groups.forEach((group) => {
            stompClient.subscribe(`/topic/public/${group.id}`, (sdkEvent) => {
              const message = JSON.parse(sdkEvent.body);
              onNewMessageReceived(message);
            });
          });
        }
      } catch (e) {
        console.error("Fehler beim Abonnieren der Gruppen:", e);
      }
    },

    onStompError: (frame) => {
      console.error("STOMP Fehler: " + frame.headers["message"]);
    },
  });

  stompClient.activate();
}

export function sendMessageToSocket(groupId, content, username) {
  if (!stompClient || !stompClient.connected) {
    console.warn("WebSocket ist nicht verbunden");
    return;
  }

  const message = {
    senderName: username,
    content: content,
    groupId: groupId,
  };

  stompClient.publish({
    destination: "/app/chat.sendMessage",
    body: JSON.stringify(message),
  });
}

export function disconnectWebSocket() {
  if (stompClient) {
    stompClient.deactivate();
    console.log("WebSocket getrennt");
  }
}

export async function fetchData(url, method, body) {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const fetchInfo = {
    method: method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
      Authorization:`Bearer ${token}`,
    },
    //header schicken das backend erkennt das frontend den request schickt
    credentials: "include",
  };

  if (body) {
    fetchInfo.body = JSON.stringify(body);
  }

  console.log(`Fetching ${method} ${url} with body:`, body);

  const res = await fetch(url, fetchInfo);

  console.log(`Response from ${url}:`, res);

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Fetch error:", res.status, errorText);
    return null;
  }

  let data = await res.json();

  return data;
}

export async function login(username, password) {
  const url = `${BASE_URL}/login`;

  await SecureStore.deleteItemAsync(TOKEN_KEY);

  const data = await fetchData(url, "POST", { username, password });

  if (!data || typeof data.token !== "string" || data.token.length === 0) {
    throw new Error("Login-Antwort enthielt keinen gültigen Token.");
  }

  await SecureStore.setItemAsync(TOKEN_KEY, data.token);

  return data;
}

export async function fetchGroups() {
  const url = BASE_URL + "/groups/";

  const groups = await fetchData(url, "GET", null);

  return groups;
}

export async function loadChatInfo(groupId) {
  const url = BASE_URL + "/groups/" + encodeURIComponent(groupId);

  const messages = await fetchData(url, "GET", null);

  if (!messages) {
    return chatCache[groupId] || [];
  }

  const cached = chatCache[groupId] || [];

  const merged = [...messages, ...cached].reduce((acc, msg) => {
    acc[msg.id] = msg;
    return acc;
  }, {});

  const finalMessages = Object.values(merged).sort((a, b) => a.id - b.id);

  chatCache[groupId] = finalMessages;

  return finalMessages;
}