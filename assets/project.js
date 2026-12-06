// project.html?slug=... : renders one case study in the browser from content.js,
// with the same template the build script uses for work/<slug>.html.
import data from "../content.js";
import { projectMain, missing } from "./render.js";

const root = document.querySelector("[data-project-root]");
const slug = new URLSearchParams(location.search).get("slug");
const project = data.projects.find((p) => p.slug === slug);

if (project) {
  root.innerHTML = projectMain(data, project, "");
  document.title = `${project.title}: ${data.person.name}`;
} else if (slug) {
  root.innerHTML = missing(data, "", "No project called that.", `Nothing in content.js has the slug "${slug}". These are the projects that exist:`);
}

await import("./main.js");
