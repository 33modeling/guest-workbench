"""Preview a single BIOS VMDK in a disposable, offline QEMU guest."""
import argparse
from pathlib import Path
import subprocess
import tempfile


def preview(disk, memory, cores, headless=False, runner=subprocess.run):
    disk = disk.resolve(strict=True)
    if not disk.is_file() or disk.suffix.lower() != ".vmdk":
        raise ValueError("로컬 VMDK 파일을 지정하세요.")
    if not 128 <= memory <= 32768 or not 1 <= cores <= 16:
        raise ValueError("메모리는 128~32768 MiB, CPU는 1~16개까지 지정하세요.")
    with tempfile.TemporaryDirectory(prefix="guest-workbench-") as folder:
        overlay = Path(folder) / "session.qcow2"
        runner(["qemu-img", "create", "-q", "-f", "qcow2", "-F", "vmdk",
                "-b", str(disk), str(overlay)], check=True)
        command = ["qemu-system-x86_64", "-machine", "pc,accel=kvm:tcg",
                   "-smp", str(cores), "-m", str(memory), "-nic", "none",
                   "-drive", f"file={overlay},format=qcow2,if=ide", "-no-reboot"]
        if headless:
            command.extend(["-display", "none", "-serial", "none", "-monitor", "stdio"])
        runner(command, check=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("disk", type=Path)
    p.add_argument("--memory", type=int, default=1024)
    p.add_argument("--cores", type=int, default=2)
    p.add_argument("--headless", action="store_true")
    a = p.parse_args()
    preview(a.disk, a.memory, a.cores, a.headless)
