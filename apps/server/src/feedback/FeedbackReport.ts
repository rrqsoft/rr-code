import { AgentFeedbackKind, AgentFeedbackTrace } from "@rrwtools/contracts";
import { resolveRrwMcpToolId } from "@rrwtools/shared/rrwMcpToolPresentation";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as Struct from "effect/Struct";

// Code points, as the scrubber caps them, so a valid input stays a valid report after redaction.
const FeedbackText = Schema.String.check(Schema.isMaxCodePoints(300));

/** Turns the outline of a requested report covers at least. */
export const FEEDBACK_TRACE_TURNS = 5;

const reportFields = {
  kind: AgentFeedbackKind,
  subject: Schema.String.annotate({ description: "rrw tool name, `rrw` command, or `general`." }),
  expected: FeedbackText,
  actual: FeedbackText,
  workaround: FeedbackText.annotate({ description: "What you did instead, or empty." }),
  // Annotate before the default: an annotation after it never reaches the JSON schema.
  userRequested: Schema.Boolean.annotate({ description: "The user asked for this report." }).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed(false)),
  ),
};

export const FeedbackInput = Schema.Struct({
  ...reportFields,
  turns: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1))
    .annotate({
      description: "How many recent turns, counting this one, the problem spans.",
    })
    .pipe(Schema.withDecodingDefaultKey(Effect.succeed(1))),
});

export const FeedbackTrace = AgentFeedbackTrace;
export type FeedbackTrace = AgentFeedbackTrace;

const storedFields = {
  id: Schema.String,
  threadId: Schema.NullOr(Schema.String),
  createdAt: Schema.String,
  source: Schema.Literals(["mcp", "cli"]),
  sent: Schema.Boolean,
};

export const FeedbackReport = Schema.Struct({
  ...reportFields,
  ...storedFields,
  trace: Schema.NullOr(FeedbackTrace),
});

/** What `rrw_feedback` answers: the report, with only the size of what its trace attached. */
export const FeedbackSubmitResult = Schema.Struct({
  ...reportFields,
  ...storedFields,
  trace: Schema.NullOr(FeedbackTrace.mapFields(Struct.omit(["entries"]))),
});

export const FEEDBACK_AWAITING_APPROVAL_NOTE =
  "The user sees this report in a card and chooses there whether to send it and whether to include the conversation. Nothing is sent until they do, and you will not learn their choice. Do not wait for it or send it another way. Call again only if the user asks to change it; that shows a new card.";

/** What `rrw_feedback` answers for a requested report: shown to the user, not yet sent. */
export const FeedbackAwaitingApproval = Schema.Struct({
  status: Schema.Literal("awaiting_approval"),
  note: Schema.String,
});
export type FeedbackAwaitingApproval = typeof FeedbackAwaitingApproval.Type;

export const FEEDBACK_OFF_MESSAGE =
  "Agent feedback is off. Turn it on in rrw under Settings > Labs, then try again.";

export class FeedbackOffError extends Schema.TaggedError<FeedbackOffError>()(
  "FeedbackOffError",
  {},
) {
  override get message() {
    return FEEDBACK_OFF_MESSAGE;
  }
}

export type FeedbackSource = "mcp" | "cli";

// Requested reports count when their card is shown, unprompted ones when stored.
export const MAX_REPORTS_PER_TURN = 3;
// Reports from no turn, such as `rrw feedback`, have no turn to count in.
export const MAX_REPORTS_OUTSIDE_TURNS_PER_HOUR = 10;

// One machine sends a problem (a subject and the failed call it follows) once in this long, so a
// day's reports of a problem count machines. Repeats are kept here and not sent.
export const REPEAT_REPORT_WINDOW_HOURS = 24;

export class FeedbackLimitError extends Schema.TaggedError<FeedbackLimitError>()(
  "FeedbackLimitError",
  { scope: Schema.Literals(["turn", "hour", "cards"]) },
) {
  override get message() {
    switch (this.scope) {
      case "turn":
        return `This turn already sent ${MAX_REPORTS_PER_TURN} agent feedback reports; nothing was sent.`;
      case "cards":
        return `This turn already showed the user ${MAX_REPORTS_PER_TURN} agent feedback reports to approve; nothing was shown.`;
      case "hour":
        return `This machine already sent ${MAX_REPORTS_OUTSIDE_TURNS_PER_HOUR} agent feedback reports outside a turn in the last hour; nothing was sent.`;
    }
  }
}

export class FeedbackNotRequestedError extends Schema.TaggedError<FeedbackNotRequestedError>()(
  "FeedbackNotRequestedError",
  { source: Schema.Literals(["mcp", "cli"]) },
) {
  override get message() {
    return this.source === "cli"
      ? "Agent feedback is set to When I ask: ask your agent in a thread to send it, so you can approve what is sent."
      : "Agent feedback is set to When I ask: send a report only when the user asks for one.";
  }
}

export class FeedbackStorageError extends Schema.TaggedError<FeedbackStorageError>()(
  "FeedbackStorageError",
  { cause: Schema.Defect() },
) {
  override get message() {
    return "Could not save agent feedback.";
  }
}

/** The MCP client label `rrw feedback` signs in with, so its reports count as `cli`. */
export const FEEDBACK_CLI_CLIENT_LABEL = "rrw feedback cli";

/** Listed `rrw` command paths a report may name. */
const RRW_CLI_COMMANDS: ReadonlyArray<string> = [
  "rrw",
  "rrw help",
  "rrw serve",
  "rrw app",
  "rrw pair",
  "rrw auth",
  "rrw auth connect-device",
  "rrw auth connect-device approve",
  "rrw auth connect-device list",
  "rrw auth connect-device revoke",
  "rrw auth pairing",
  "rrw auth pairing create",
  "rrw auth pairing list",
  "rrw auth pairing revoke",
  "rrw auth session",
  "rrw auth session issue",
  "rrw auth session list",
  "rrw auth session revoke",
  "rrw environment",
  "rrw environment name",
  "rrw environment link",
  "rrw environment list",
  "rrw environment unlink",
  "rrw browser",
  "rrw browser setup",
  "rrw project",
  "rrw project add",
  "rrw project remove",
  "rrw project rename",
  "rrw thread",
  "rrw thread list",
  "rrw thread start",
  "rrw thread send",
  "rrw thread show",
  "rrw feedback",
  "rrw feedback list",
  "rrw workflow",
  "rrw workflow start",
  "rrw workflow list",
  "rrw workflow show",
  "rrw workflow resume",
  "rrw workflow cancel",
  "rrw workflow signal",
  "rrw workflow withdraw",
  "rrw workflow questions",
  "rrw workflow hooks",
  "rrw workflow store",
  "rrw workflow store list",
  "rrw workflow store set",
  "rrw workflow store delete",
  "rrw up",
  "rrw status",
  "rrw service",
  "rrw service install",
  "rrw service restart",
  "rrw service uninstall",
  "rrw service status",
  "rrw service protect",
  "rrw update",
  "rrw install",
  "rrw uninstall",
  "rrw theme",
  "rrw theme set",
  "rrw theme clear",
  "rrw theme show",
  "rrw trace",
  "rrw trace summary",
  "rrw doctor",
  "rrw policy",
  "rrw policy show",
  "rrw policy check",
  "rrw policy templates",
  "rrw policy settings",
  "rrw triage",
  "rrw connect",
  "rrw connect link",
  "rrw connect login",
  "rrw connect logout",
  "rrw connect publish",
  "rrw connect request",
  "rrw connect request status",
  "rrw connect request cancel",
  "rrw connect status",
  "rrw connect unlink",
];

export type FeedbackInput = typeof FeedbackInput.Type;
export type FeedbackReport = typeof FeedbackReport.Type;

// The shared resolver knows the presented tools; the prefix covers the rest, such as these.
// Codex also registers `rrw-direct` for rrwtools it keeps out of Code Mode.
const RRW_PREFIX = /^(?:mcp[-_]{1,2})?rrw(?:[-_]direct)?(?:_{1,2}|[.:/])/iu;

/** The bare name of a registered rrw tool however a provider prefixed it, else undefined. */
export const resolveRrwToolName = (name: string, toolNames: ReadonlyArray<string>) => {
  if (toolNames.includes(name)) return name;
  const tool = resolveRrwMcpToolId(name) ?? name.replace(RRW_PREFIX, "");
  if (toolNames.includes(tool)) return tool;
  // OpenCode 2 prefixes tools with `rrw-<thread>_`, underscores and all: the longest name wins.
  if (!/^rrw-/iu.test(name)) return undefined;
  return toolNames
    .filter((candidate) => name.endsWith(`_${candidate}`))
    .toSorted((a, b) => b.length - a.length)[0];
};

/**
 * The stored subject: a rrw tool, a `rrw` command, or `general` for anything else. An agent names
 * what it had trouble with, such as a bundled CLI; refusing that loses the report, and storing it
 * would send its free text.
 */
export const resolveFeedbackSubject = (value: string, toolNames: ReadonlyArray<string>) => {
  const subject = value.trim();
  if (RRW_CLI_COMMANDS.includes(subject)) return subject;
  return resolveRrwToolName(subject, toolNames) ?? "general";
};
