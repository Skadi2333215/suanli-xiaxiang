export type RequestStatus = "open" | "paired" | "solved" | "closed";

export const STATUS_LABEL: Record<RequestStatus, string> = {
  open: "求援中",
  paired: "已对接",
  solved: "已解决",
  closed: "已撤回",
};

/** 作者可做的状态流转（与设计稿一致） */
export const STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  open: ["paired", "closed"],
  paired: ["solved", "closed"],
  solved: [],
  closed: [],
};

export interface RequestComment {
  id: number;
  author: string;
  authorImage: string | null;
  text: string;
  createdAt: string;
}

export interface HelpRequest {
  id: number;
  repo: string;
  issueUrl: string;
  issueNumber: string;
  summary: string;
  status: RequestStatus;
  /** Better Auth 的 user.id（判断「是不是作者」） */
  authorId: string;
  author: string;
  authorImage: string | null;
  createdAt: string;
  comments: RequestComment[];
}
