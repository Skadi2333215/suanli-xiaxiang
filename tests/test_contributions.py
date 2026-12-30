from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from scripts import contributions as sync


URL = "https://github.com/Org/Project/pull/12"
KEY = ("org/project", 12)
REPORT = """# Contributions
<!-- stats:start -->
<!-- stats:end -->

## 通过其他方式交付的贡献

| [Ann](志愿者档案/ann.md) | [test](https://github.com/Org/Project/issues/3) | preserved |
| [Ann](志愿者档案/ann.md) | [test](https://github.com/Org/Other/issues/2) | another |

## 上游 PR 进度
<!-- progress:start -->
<!-- progress:end -->

## 活动足迹
historical text
"""
HOME = f"""<!-- stats:start -->
<!-- stats:end -->

| [Project]({URL}) | example | 开放 |
| [Review](https://github.com/Org/Project/issues/3) | see {URL} | 待确认 |
"""


def issue(body=URL, number=3, login="Ann"):
    return {"user": {"login": login}, "number": number, "body": body, "comments": 0}


def live(state="OPEN", author="ann"):
    return {KEY: sync.Pull("Org/Project", 12, author, state)}


class RegistryTests(unittest.TestCase):
    def setUp(self):
        self.r = sync.Registry()

    def profile(self, row, name="ann"):
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / f"{name}.md"
            path.write_text(f"# {name}\n\n| 上游 PR | 说明 |\n| --- | --- |\n{row}\n\n", encoding="utf-8")
            self.r.profile(path)

    def test_issue_edits_author_comments_and_profile_deduplicate(self):
        self.profile(f"| [Original]({URL}) | unrelated {URL}3 |")
        self.r.issue(issue(f"{URL.lower()}/files\n{sync.HOME}/pull/5"), [
            issue(URL + "#comment"), issue(URL + "4", login="other"), issue(URL + "5"),
        ])
        self.assertEqual(self.r.keys(), [KEY, ("org/project", 125)])
        self.r = sync.Registry()
        self.r.issue(issue(URL + "6"), [])
        self.assertEqual(self.r.keys(), [("org/project", 126)])

    def test_label_filter_closed_issues_pagination_and_not_pr_comments(self):
        with TemporaryDirectory() as tmp, patch.object(sync, "api") as api:
            api.side_effect = [
                [[dict(issue(), state="closed", comments=1)], [dict(issue(URL + "2"), pull_request={})]],
                [[], [issue(URL + "1")]],
            ]
            self.r.collect(Path(tmp))
        self.assertEqual(len(self.r.keys()), 2)
        self.assertIn("state=all&labels=", api.call_args_list[0].args[0])
        self.assertIn("--paginate", api.call_args_list[0].args)
        self.assertIn("/issues/3/comments?", api.call_args_list[1].args[0])

    def test_optional_story_and_issue_markers_are_not_authority(self):
        self.r.issue(issue(URL + " <!-- manual-adoption -->\n### 最想分享的一件事\n" + URL + "2"), [])
        self.assertEqual(self.r.keys(), [KEY])
        self.assertFalse(self.r.manual)
        _, total = sync.verify(self.r, live("CLOSED"), {})
        self.assertEqual(total[KEY].state, "CLOSED")

    def test_wrong_author_and_missing_new_pull_wait_for_review(self):
        self.r.issue(issue(f"{URL}\n{URL}3 <!-- coauthor -->"), [])
        _, total = sync.verify(self.r, live(author="other"), {})
        self.assertFalse(total)
        self.assertEqual(len(self.r.review), 2)

    def test_coauthors_count_only_once_globally(self):
        self.r.issue(issue(), [])
        self.profile(f"| {URL} | proof <!-- coauthor --> |", "bob")
        users, total = sync.verify(self.r, live(), {})
        self.assertEqual(set(users), {"ann", "bob"})
        self.assertEqual(len(total), 1)

    def test_manual_adoption_needs_evidence_and_merge_wins(self):
        with self.assertRaises(ValueError):
            self.profile(f"| {URL} | <!-- manual-adoption --> |")
        self.profile(f"| {URL} | {URL}#issuecomment-111 <!-- manual-adoption --> |")
        for upstream, expected in [("CLOSED", "MANUAL"), ("MERGED", "MERGED")]:
            _, total = sync.verify(self.r, live(upstream), {})
            self.assertEqual(total[KEY].state, expected)

    def test_rename_old_and_new_urls(self):
        self.r.issue(issue(URL + "\n" + URL.replace("Org/", "New/")), [])
        pr = sync.Pull("New/Project", 12, "ann", "MERGED")
        _, total = sync.verify(self.r, {KEY: pr, pr.key: pr}, {})
        self.assertEqual(list(total), [pr.key])

    def test_preserve_stories_idempotence_and_project_union(self):
        self.r.issue(issue(), [])
        out, text = sync.render(self.r, live("MERGED"), REPORT, HOME)
        self.assertIn("2 个上游项目", text)
        self.assertIn("1 份获采纳", text)
        self.assertIn("preserved", out[sync.REPORT])
        self.assertIn("historical text", out[sync.REPORT])
        self.assertIn("example | 已合并", out["README.md"])
        self.assertIn("待确认", out["README.md"])
        again, _ = sync.render(self.r, live("MERGED"), out[sync.REPORT], out["README.md"])
        self.assertEqual(out, again)

    def test_not_found_preserves_last_known_then_recovers(self):
        self.r.issue(issue(), [])
        first, _ = sync.render(self.r, live(), REPORT, HOME)
        missing, _ = sync.render(self.r, {}, first[sync.REPORT], HOME)
        self.assertIn("保留上次状态", missing[sync.REPORT])
        self.assertIn("开放（1）", missing[sync.REPORT])
        fresh = sync.Registry()
        fresh.issue(issue(), [])
        final, _ = sync.render(fresh, live("MERGED"), missing[sync.REPORT], HOME)
        self.assertIn("已合并（1）", final[sync.REPORT])
        self.assertNotIn("保留上次状态", final[sync.REPORT])

    def test_credit_privacy_and_untrusted_text(self):
        for credit in ("不展示", "![x](https://example.org) | spam", "_No response_"):
            registry = sync.Registry()
            registry.issue(issue(f"{URL}\r\n### 希望怎样署名？\r\n\r\n{credit}\r\n"), [])
            out, text = sync.render(registry, live(), REPORT, HOME)
            self.assertIn("1 份 PR", text)
            self.assertNotIn(credit, out[sync.REPORT])
            self.assertEqual(URL in out[sync.REPORT], credit != "不展示")

    def test_community_credit_counts_people_without_inflating_upstream_totals(self):
        self.profile("# Website contributor", "bob")
        self.r.issue(issue(), [])
        local = f"[官网]({sync.HOME}/pull/19)"
        report = REPORT + (
            "\n## 社区建设\n\n"
            f"| [Bob](志愿者档案/bob.md) | {local} | Website |\n"
            f"| [Ann](志愿者档案/ann.md) | {local} | Testing |\n"
        )
        out, title = sync.render(self.r, live("MERGED"), report, HOME)
        self.assertIn("2 位志愿者", title)
        self.assertIn("1 位参与了", title)
        self.assertIn("2 个上游项目", title)
        self.assertIn("1 份 PR", title)
        self.assertIn("1 份获采纳", title)
        self.assertIn("1 项社区建设", out[sync.REPORT])
        self.assertIn("[档案](志愿者档案/bob.md)", out[sync.REPORT])
        self.assertNotIn("prs-bob", out[sync.REPORT])
        self.assertIn("贡献成果汇总.md#社区建设", out["README.md"])
        self.assertEqual(sync.last_known(out[sync.REPORT]), {("ann", KEY): live("MERGED")[KEY]})

    def test_no_pr_registration_visible_for_review(self):
        self.r.issue(issue("https://github.com/Org/Project/issues/1"), [])
        self.assertTrue(self.r.review)

    def test_verified_registration_creates_a_profile_only_once(self):
        self.r.issue(issue(URL + "\n### 希望怎样署名？\n\nAnn Lee"), [])
        out, _ = sync.render(self.r, live(), REPORT, HOME)
        name = "志愿者档案/ann.md"
        self.assertIn("# Ann Lee", out[name])
        self.assertIn("[档案](" + name + ")", out[sync.REPORT])
        self.assertEqual(out[name].count(URL), 1)
        with TemporaryDirectory() as tmp:
            p = Path(tmp) / "ann.md"
            p.write_text(out[name], encoding="utf-8")
            r = sync.Registry()
            r.profile(p)
            self.assertEqual(r.keys(), [])
            r.issue(issue(URL + "\n### 希望怎样署名？\n\nAnn Lee"), [])
            again, _ = sync.render(r, live(), out[sync.REPORT], out["README.md"])
            self.assertNotIn(name, again)
            self.assertEqual(again[sync.REPORT], out[sync.REPORT])
            merged, _ = sync.render(r, live("MERGED"), out[sync.REPORT], HOME)
            self.assertIn("已合并", merged[name])

    def test_addition_and_withdrawal_preserve_curated_rows(self):
        self.profile(f"| {URL} | testing notes |")
        self.r.issue(issue(URL + "\n" + URL + "3"), [])
        extra = sync.Pull("Org/Project", 123, "ann", "OPEN")
        out, _ = sync.render(self.r, {**live(), extra.key: extra}, REPORT, HOME)
        name = "志愿者档案/ann.md"
        self.assertIn("testing notes", out[name])
        self.assertIn(extra.link(), out[name])
        self.assertNotIn(live()[KEY].link(), out[name])
        original = self.r.archives["ann"][1]
        with TemporaryDirectory() as tmp:
            p = Path(tmp) / "ann.md"
            p.write_text(out[name], encoding="utf-8")
            r = sync.Registry()
            r.profile(p)
            self.assertEqual(r.keys(), [KEY])
            after, _ = sync.render(r, live(), out[sync.REPORT], HOME)
            self.assertEqual(after[name], original)

    def test_no_public_profile_for_hidden_or_unmatched_registration(self):
        for body, author in [(URL, "bob"), (URL + "\n### 希望怎样署名？\n不展示", "ann")]:
            r = sync.Registry()
            r.issue(issue(body), [])
            out, _ = sync.render(r, live(author=author), REPORT, HOME)
            self.assertNotIn("志愿者档案/ann.md", out)

    def test_corrected_registration_cannot_retain_generated_evidence(self):
        self.r.issue(issue(), [])
        out, _ = sync.render(self.r, live(), REPORT, HOME)
        name = "志愿者档案/ann.md"
        with TemporaryDirectory() as tmp:
            p = Path(tmp) / "ann.md"
            p.write_text(out[name], encoding="utf-8")
            r = sync.Registry()
            r.profile(p)
            r.issue(issue(URL + "\n### 希望怎样署名？\n不展示"), [])
            private, _ = sync.render(r, live(), out[sync.REPORT], HOME)
            self.assertIsNone(private[name])
            self.assertNotIn(URL, private[sync.REPORT])

    def test_malformed_markers_fail_closed(self):
        for text in ["", REPORT * 2, REPORT.replace("stats:start", "missing")]:
            with self.assertRaises(ValueError):
                sync.render(self.r, {}, text, HOME)

    def test_graphql_partial_data_and_private_repo(self):
        valid = {"isPrivate": False, "nameWithOwner": "Org/Project",
                 "pullRequest": {"author": {"login": "Ann"}, "state": "OPEN"}}
        with patch.object(sync, "api", return_value={
            "data": {"p0": valid, "p1": None, "p2": dict(valid, isPrivate=True)},
            "errors": [{"type": "NOT_FOUND", "path": ["p1"]}],
        }):
            self.assertEqual(sync.lookup([KEY, ("x/y", 1), ("a/b", 2)]), live())

    def test_rate_limit_cannot_generate_false_closures(self):
        with patch.object(sync, "api", return_value={"errors": [{"type": "RATE_LIMITED"}]}):
            with self.assertRaises(RuntimeError):
                sync.lookup([KEY])


if __name__ == "__main__":
    unittest.main()
