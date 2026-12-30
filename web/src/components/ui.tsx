"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

interface ConfirmOptions {
  title: string;
  message: string;
  label: string;
  danger?: boolean;
  github?: boolean;
}

interface UiApi {
  /** 底部 toast（设计稿 #notice） */
  toast: (message: string) => void;
  /** 确认弹层（设计稿 ask()）。返回用户是否点了确认 */
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const UiCtx = createContext<UiApi | null>(null);

export function useUi(): UiApi {
  const ctx = useContext(UiCtx);
  if (!ctx) throw new Error("useUi must be used inside <UiProvider>");
  return ctx;
}

/** 全局 UI：toast + 原生 <dialog> 弹层（对应设计稿的 #notice / #modal） */
export function UiProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const toast = useCallback((message: string) => {
    setNotice(message);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setNotice(null), 2800);
  }, []);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [dialog, setDialog] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((v: boolean) => void) | null>(null);
  const actionRef = useRef<(() => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setDialog(opts);
    });
  }, []);

  // 打开/关闭原生 dialog
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (dialog && !d.open) d.showModal();
    if (!dialog && d.open) d.close();
  }, [dialog]);

  const close = useCallback((result: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setDialog(null);
    resolve?.(result);
    const action = actionRef.current;
    actionRef.current = null;
    if (result && action) action();
  }, []);

  const api: UiApi = { toast, confirm };

  return (
    <UiCtx.Provider value={api}>
      {children}
      <dialog
        ref={dialogRef}
        id="modal"
        aria-labelledby="modal-heading"
        onCancel={(e) => {
          e.preventDefault();
          close(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) close(false);
        }}
      >
        <button type="button" aria-label="关闭" id="dismiss" className="od-touch" onClick={() => close(false)}>
          <Icon name="x" />
        </button>
        <div id="modal-body">
          {dialog ? (
            <>
              <h2 id="modal-heading">{dialog.title}</h2>
              <p className="hint" dangerouslySetInnerHTML={{ __html: dialog.message }} />
              <div className="form-end">
                <button type="button" className="btn secondary" id="cancel-modal" onClick={() => close(false)}>
                  取消
                </button>
                <button
                  type="button"
                  className={`btn ${dialog.danger ? "danger" : "github"}`}
                  id="confirm-modal"
                  onClick={() => close(true)}
                >
                  {dialog.github ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/images/github.svg" width="18" height="18" alt="" />
                  ) : null}
                  {dialog.label}
                </button>
              </div>
            </>
          ) : null}
        </div>
      </dialog>
      <div id="notice" role="status" aria-live="polite" hidden={!notice}>
        {notice ?? ""}
      </div>
    </UiCtx.Provider>
  );
}
