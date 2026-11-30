"""Select a VMDK and run a disposable desktop guest."""
import subprocess
import sys
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk


def main():
    root = tk.Tk()
    root.title("Guest Workbench · 가상 머신 미리보기")
    panel = ttk.Frame(root, padding=20)
    panel.pack(fill="both", expand=True)
    disk, memory, cores = tk.StringVar(), tk.StringVar(value="1024"), tk.StringVar(value="2")
    ttk.Label(panel, text="VMDK 임시 부팅", font=("", 16)).grid(row=0, column=0, sticky="w")
    ttk.Entry(panel, textvariable=disk, width=40).grid(row=1, column=0, pady=8)
    def choose():
        value = filedialog.askopenfilename(filetypes=[("VMware 디스크", "*.vmdk")])
        if value:
            disk.set(value)
    ttk.Button(panel, text="디스크 선택", command=choose).grid(row=1, column=1)
    for row, label, variable in [(2, "메모리 (MiB)", memory), (3, "CPU 개수", cores)]:
        ttk.Label(panel, text=label).grid(row=row, column=0, sticky="w")
        ttk.Entry(panel, textvariable=variable, width=8).grid(row=row, column=1)
    status = ttk.Label(panel, text="종료하면 임시 변경 사항을 삭제합니다.")
    status.grid(row=4, column=0, pady=12)
    def launch():
        try:
            child = subprocess.Popen([sys.executable, str(Path(__file__).with_name("preview.py")),
                                      disk.get(), "--memory", memory.get(), "--cores", cores.get()])
        except OSError as exc:
            messagebox.showerror("시작 실패", str(exc))
            return
        start.state(["disabled"])
        status.configure(text="가상 머신 실행 중")
        def poll():
            code = child.poll()
            if code is None:
                root.after(300, poll)
                return
            start.state(["!disabled"])
            status.configure(text="종료했습니다." if code == 0 else f"시작 또는 실행 실패 (종료 코드 {code})")
        poll()
    start = ttk.Button(panel, text="임시 부팅", command=launch)
    start.grid(row=4, column=1)
    root.mainloop()


if __name__ == "__main__":
    main()
