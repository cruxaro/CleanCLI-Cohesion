import fs from "node:fs";
import { execFileSync } from "node:child_process";

const calendar = JSON.parse(
    fs.readFileSync("calendar.json", "utf8")
);

const git = (args) =>
    execFileSync("git", args, { encoding: "utf8" });

if (git(["remote"]).trim()) {
    throw new Error("This test requires a local-only repository.");
}

let total = 0;

for (const project of calendar.projects) {
    for (const day of project.days) {
        for (const entry of day.commits) {
            total++;

            fs.writeFileSync(
                "activity.json",
                JSON.stringify({
                    generated: true,
                    project: project.name,
                    date: day.date,
                    sequence: total
                }, null, 2)
            );

            git(["add", "activity.json"]);

            git([
                "commit",
                "--date", `${day.date}T12:00:00`,
                "-m", `test: generated calendar entry ${total}`
            ]);

            console.log(`${total}/700 | ${project.name} | ${day.date}`);
        }
    }
}

console.log(`Created ${total} test commits.`);