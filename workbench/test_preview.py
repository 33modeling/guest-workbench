import hashlib
import subprocess
import tempfile
import unittest
from pathlib import Path

from preview import preview


class PreviewTest(unittest.TestCase):
    def test_boot_and_discard(self):
        with tempfile.TemporaryDirectory() as tmp:
            disk = Path(tmp) / "original.vmdk"
            raw = Path(tmp) / "boot.img"
            # BIOS loads this sector at 0x7c00. Write 42 to the QEMU test exit port.
            sector = bytes.fromhex("ba f4 00 b0 2a ee f4").ljust(510, b"\0") + b"\x55\xaa"
            raw.write_bytes(sector.ljust(1048576, b"\0"))
            subprocess.run(["qemu-img", "convert", "-f", "raw", "-O", "vmdk", raw, disk], check=True)
            digest = hashlib.sha256(disk.read_bytes()).digest()
            overlays = []

            def run(cmd, check):
                if cmd[0] == "qemu-img":
                    overlays.append(Path(cmd[-1]))
                    return subprocess.run(cmd, check=check)
                self.assertEqual(cmd[cmd.index("-nic")+1], "none")
                result = subprocess.run(cmd + ["-device", "isa-debug-exit,iobase=0xf4,iosize=4"],
                                        stdin=subprocess.DEVNULL, capture_output=True, timeout=30)
                self.assertEqual(result.returncode, 85, result.stderr)
            preview(disk, 128, 1, True, run)
            self.assertFalse(overlays[0].exists())
            self.assertEqual(digest, hashlib.sha256(disk.read_bytes()).digest())
