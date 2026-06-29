// ChatError.tsx
import { RefreshCw } from "lucide-react";
import React, { useEffect } from "react";
import styled from "styled-components";
import type { UseStream } from "@langchain/langgraph-sdk/react";
import { GraphState } from "@/interfaces.ts";

const Wrapper = styled.div`
  padding: 10px 34px;
`;

const Inner = styled.div`
  background: #ee3e36;
  padding: 12px 12px;
  border-radius: 8px;
  border: 3px solid firebrick;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: white;
`;

const Body = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.div`
  font-weight: 500;
`;

const Detail = styled.div`
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.4;
  opacity: 0.95;
  word-break: break-word;
  white-space: pre-wrap;
`;

const RefreshButton = styled.div`
  padding: 5px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
  flex-shrink: 0;
  &:hover {
    background: #d33831;
  }
`;

interface ChatErrorProps {
  thread?: UseStream<GraphState>;
}

// Достаёт читаемый текст ошибки из thread.error. Бэкенд шлёт событие error с
// payload вида {error, message}; SDK может обернуть его в Error или строку —
// разбираем все случаи, включая JSON внутри .message.
function formatError(err: unknown): string {
  if (err == null) return "";
  if (typeof err === "string") return tryParse(err);

  const e = err as any;
  const parts: string[] = [];
  const kind = e.name && e.name !== "Error" ? e.name : e.error;
  let message = e.message ?? e.detail ?? e.error;

  if (typeof message === "string") message = tryParse(message);
  if (kind && message && kind !== message) parts.push(`${kind}: ${message}`);
  else parts.push(String(message ?? kind ?? ""));

  const text = parts.join("").trim();
  if (text) return text;
  try {
    return JSON.stringify(e);
  } catch {
    return String(e);
  }
}

// Если строка — это JSON {error, message}, вернуть человекочитаемую форму.
function tryParse(s: string): string {
  const t = s.trim();
  if (!t.startsWith("{")) return s;
  try {
    const o = JSON.parse(t);
    if (o.error && o.message) return `${o.error}: ${o.message}`;
    return o.message ?? o.error ?? s;
  } catch {
    return s;
  }
}

const ChatError = ({ thread }: ChatErrorProps) => {
  // Сырая ошибка в консоль — чтобы видеть точную форму при дебаге.
  useEffect(() => {
    if (thread?.error) console.error("[chat] stream error:", thread.error);
  }, [thread?.error]);

  if (!thread?.error || thread.isLoading) {
    return null;
  }

  const handleRetry = () => {
    thread.submit(undefined);
  };

  const detail = formatError(thread.error);

  return (
    <Wrapper>
      <Inner>
        <Body>
          <Title>В чате произошла ошибка</Title>
          {detail && <Detail>{detail}</Detail>}
        </Body>
        <RefreshButton onClick={handleRetry} title="Повторить">
          <RefreshCw color={"white"} size={16} />
        </RefreshButton>
      </Inner>
    </Wrapper>
  );
};

export default ChatError;
