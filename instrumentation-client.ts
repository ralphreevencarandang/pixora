import { initAnalytics } from "./lib/analytics";

try {
  initAnalytics();
} catch (error) {
  console.error("Could not start analytics.", error);
}
