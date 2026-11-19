import importlib.util
import json
from pathlib import Path
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("build_safari", ROOT / "scripts/build-safari.py")
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


class SafariBuildTests(unittest.TestCase):
    def test_redirect_package_contains_shared_rules_and_only_youtube_access(self):
        with tempfile.TemporaryDirectory() as directory:
            output = builder.build(Path(directory) / "safari")
            manifest = json.loads((output / "manifest.json").read_text())
            self.assertEqual(manifest["manifest_version"], 3)
            self.assertEqual(manifest["permissions"], ["declarativeNetRequestWithHostAccess"])
            self.assertEqual(set(manifest["host_permissions"]), {
                "*://youtube.com/*", "*://www.youtube.com/*",
            })
            self.assertNotIn("content_scripts", manifest)
            self.assertNotIn("chrome_url_overrides", manifest)
            resources = manifest["declarative_net_request"]["rule_resources"]
            self.assertTrue(resources)
            for resource in resources:
                self.assertTrue(resource["enabled"])
                self.assertEqual((output / resource["path"]).read_bytes(),
                                 (ROOT / resource["path"]).read_bytes())
            for icon in manifest["icons"].values():
                self.assertEqual((output / icon).read_bytes(), (ROOT / icon).read_bytes())
            # Rebuilding an installed folder must update its rules in place.
            (output / resources[0]["path"]).write_text("[]")
            builder.build(output)
            self.assertEqual((output / resources[0]["path"]).read_bytes(),
                             (ROOT / resources[0]["path"]).read_bytes())
