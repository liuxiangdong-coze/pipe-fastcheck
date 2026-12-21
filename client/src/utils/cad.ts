/**
 * CAD 二次开发脚本生成器
 * - 输出 AutoLISP (.lsp) 脚本：在 AutoCAD / 中望 ZWCAD / 浩辰 GstarCAD 等
 *   支持 LISP 的 CAD 中 APPLOAD 加载后，输入命令即可生成立体实体（SOLID）。
 * - 生成规则：标准件数据库（DN/PN 尺寸）→ 参数化 3D 建模命令序列。
 */

/** 数值格式化：保留 4 位小数并去尾零 */
export function fmtNum(n: number): string {
  const v = Math.round(n * 10000) / 10000;
  return String(v);
}

/** LISP 字符串转义 */
export function lispStr(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/** 下载文本文件（浏览器） */
export function downloadTextFile(filename: string, content: string, mime = 'text/plain'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** 复制文本到剪贴板 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

/** 生成注释行 */
const comment = (s: string): string => `; ${s}\n`;

/** Subtract：从 s1 减去 s2（s1 保留主实体句柄） */
const subtract = (s1: string, s2: string): string =>
  `(command "_SUBTRACT" ${s1} "" ${s2} "")\n`;

const union = (...ents: string[]): string =>
  `(command "_UNION" ${ents.join(' ')} "")\n`;

/** LISP 脚本通用头部（加载提示） */
function header(title: string, extra = ''): string {
  let s = '';
  s += comment('='.repeat(60));
  s += comment(title);
  s += comment('由「管道速查」生成 · 加载方法：命令行 APPLOAD 选择本文件');
  if (extra) s += comment(extra);
  s += comment('='.repeat(60));
  s += '(setvar "CMDECHO" 0)\n';
  s += '(setvar "OSMODE" 0)\n';
  return s;
}

/**
 * 法兰 3D 实体（板式平焊 简化建模）
 * 盘体 = 外径 D 圆柱 − 内孔 B1 圆柱 − 螺栓孔 n×L（沿 K 分布）
 */
export function flangeLisp(opts: {
  dn: number | string;
  pn: string;
  D: number;
  K: number;
  n: number;
  L: number;
  C: number;
  B1: number;
  cmd?: string;
}): string {
  const { dn, pn, D, K, n, L, C, B1 } = opts;
  const cmd = opts.cmd ?? `MFLANGE_${dn}_${pn.replace(/\./g, '')}`;
  let s = header(`法兰 ${dn} ${pn} 实体生成命令 : ${cmd}`, '用法：加载后输入命令名回车，选择插入点后生成');
  s += `(defun c:${cmd} (/ ins rD rB1 rL i ang px py)\n`;
  s += '  (setq ins (getpoint "\\n指定法兰中心点: "))\n';
  s += `  (setq rD (/ ${fmtNum(D)} 2.0))\n`;
  s += `  (setq rB1 (/ ${fmtNum(B1)} 2.0))\n`;
  s += `  (setq rL (/ ${fmtNum(L)} 2.0))\n`;
  s += `  (setq n ${n})\n`;
  // 盘体（底面中心 = 插入点 ins）
  s += `  (command "_CYLINDER" ins rD (/ ${fmtNum(C)} 2.0))\n`;
  s += '  (setq s1 (entlast))\n';
  // 内孔
  s += `  (command "_CYLINDER" ins rB1 (/ ${fmtNum(C)} 2.0))\n`;
  s += subtract('s1', '(entlast)');
  // 螺栓孔（沿 K 中心圆分布，打入盘体）
  s += '  (setq i 0)\n';
  s += `  (while (< i n)\n`;
  s += `    (setq ang (* i (/ (* 2.0 pi) n)))\n`;
  s += `    (setq px (* (/ ${fmtNum(K)} 2.0) (cos ang)))\n`;
  s += `    (setq py (* (/ ${fmtNum(K)} 2.0) (sin ang)))\n`;
  s += '    (command "_CYLINDER" (list (+ (car ins) px) (+ (cadr ins) py) (caddr ins)) rL'
    + ` (/ ${fmtNum(C)} 2.0))\n`;
  s += subtract('s1', '(entlast)');
  s += '    (setq i (1+ i))\n';
  s += '  )\n';
  s += '  (princ (strcat "\\n法兰实体已生成: " (itoa n) " 个螺栓孔"))\n';
  s += '  (princ)\n';
  s += ')\n';
  s += '(princ "\\n法兰脚本已加载，输入命令: ' + cmd + '\\n")\n';
  return s;
}

/**
 * 钢管 3D 实体（单根）：外径圆柱 − 内径圆柱，长度 len
 */
export function pipeLisp(opts: {
  dn: number | string;
  od: number;
  wall: number;
  len: number;
  cmd?: string;
}): string {
  const { dn, od, wall, len } = opts;
  const cmd = opts.cmd ?? `MPIPE_${dn}`;
  let s = header(`钢管 DN${dn} 实体生成命令 : ${cmd}`, '用法：加载后输入命令名回车，指定起点生成');
  s += `(defun c:${cmd} (/ ins rO rI h)\n`;
  s += '  (setq ins (getpoint "\\n指定钢管起点(底面圆心): "))\n';
  s += `  (setq rO (/ ${fmtNum(od)} 2.0))\n`;
  s += `  (setq rI (- rO ${fmtNum(wall)}))\n`;
  s += `  (setq h ${fmtNum(len)})\n`;
  s += '  (command "_CYLINDER" ins rO h)\n';
  s += '  (setq s1 (entlast))\n';
  s += '  (command "_CYLINDER" ins rI h)\n';
  s += subtract('s1', '(entlast)');
  s += '  (princ "\\n钢管实体已生成")\n';
  s += '  (princ)\n';
  s += ')\n';
  s += '(princ "\\n钢管脚本已加载，输入命令: ' + cmd + '\\n")\n';
  return s;
}

/**
 * 弯头 3D 实体（扫掠）：
 * 中心线为 1/4 圆弧（角度 angleDeg，默认 90°），扫掠外/内圆后相减。
 */
export function elbowLisp(opts: {
  dn: number | string;
  od: number;
  wall: number;
  radius: number;
  angleDeg?: number;
  cmd?: string;
}): string {
  const { dn, od, wall, radius } = opts;
  const angleDeg = opts.angleDeg ?? 90;
  const cmd = opts.cmd ?? `MELBOW_${dn}_${angleDeg}`;
  let s = header(
    `弯头 DN${dn} ${angleDeg}° 实体生成命令 : ${cmd}`,
    '注：使用 SWEEP 扫掠，需要支持 3D 的 AutoCAD/中望/浩辰',
  );
  s += `(defun c:${cmd} (/ ins rO rI R a1 a2)\n`;
  s += '  (setq ins (getpoint "\\n指定弯头内侧交点(圆弧圆心处): "))\n';
  s += `  (setq R ${fmtNum(radius)})\n`;
  s += `  (setq rO (/ ${fmtNum(od)} 2.0))\n`;
  s += `  (setq rI (- rO ${fmtNum(wall)}))\n`;
  s += `  (setq a1 (/ (* ${fmtNum(angleDeg)} pi) 180.0))\n`;
  // 画外径扫掠：截面圆在端点 + 圆弧路径（简化：竖直圆 + 平面圆弧）
  s += '  (command "_UCS" "W")\n';
  s += '  (command "_CIRCLE" (list (car ins) (cadr ins) (+ (caddr ins) R)) rO)\n';
  s += '  (setq sec1 (entlast))\n';
  s += '  (command "_ARC" (list (car ins) (cadr ins) (+ (caddr ins) R))'
    + ' (list (car ins) (cadr ins) (caddr ins))'
    + ' (list (car ins) (+ (cadr ins) R) (caddr ins)))\n';
  s += '  (setq path1 (entlast))\n';
  s += '  (command "_SWEEP" sec1 "" path1)\n';
  s += '  (setq s1 (entlast))\n';
  s += '  (command "_UCS" "W")\n';
  s += '  (command "_CIRCLE" (list (car ins) (cadr ins) (+ (caddr ins) R)) rI)\n';
  s += '  (setq sec2 (entlast))\n';
  s += '  (command "_ARC" (list (car ins) (cadr ins) (+ (caddr ins) R))'
    + ' (list (car ins) (cadr ins) (caddr ins))'
    + ' (list (car ins) (+ (cadr ins) R) (caddr ins)))\n';
  s += '  (setq path2 (entlast))\n';
  s += '  (command "_SWEEP" sec2 "" path2)\n';
  s += subtract('s1', '(entlast)');
  s += '  (princ "\\n弯头实体已生成")\n';
  s += '  (princ)\n';
  s += ')\n';
  s += '(princ "\\n弯头脚本已加载，输入命令: ' + cmd + '\\n")\n';
  return s;
}

/**
 * 三通 3D 实体：三个圆柱（主管 X 向 + 支管 Z 向）并集 − 内腔并集
 * 主管总长 2C（中心至端面 C），支管长 C
 */
export function teeLisp(opts: {
  dn: number | string;
  od: number;
  wall: number;
  c: number;
  cmd?: string;
}): string {
  const { dn, od, wall, c } = opts;
  const cmd = opts.cmd ?? `MTEE_${dn}`;
  let s = header(`三通 DN${dn} 实体生成命令 : ${cmd}`, '主管沿 X，支管沿 Z；中心在插入点');
  s += `(defun c:${cmd} (/ ins rO rI lenC)\n`;
  s += '  (setq ins (getpoint "\\n指定三通中心: "))\n';
  s += `  (setq rO (/ ${fmtNum(od)} 2.0))\n`;
  s += `  (setq lenC ${fmtNum(c)})\n`;
  s += `  (command "_CYLINDER" (list (- (car ins) lenC) (cadr ins) (caddr ins)) rO "A" (list (+ (car ins) lenC) (cadr ins) (caddr ins)))\n`;
  s += '  (setq s1 (entlast))\n';
  s += `  (command "_CYLINDER" ins rO ${fmtNum(c)})\n`; // 支管向上
  s += union('s1', '(entlast)');
  s += `  (setq rI (- rO ${fmtNum(wall)}))\n`;
  s += `  (command "_CYLINDER" (list (- (car ins) lenC) (cadr ins) (caddr ins)) rI "A" (list (+ (car ins) lenC) (cadr ins) (caddr ins)))\n`;
  s += '  (setq s2 (entlast))\n';
  s += `  (command "_CYLINDER" ins rI ${fmtNum(c)})\n`;
  s += union('s2', '(entlast)');
  s += subtract('s1', 's2');
  s += '  (princ "\\n三通实体已生成")\n';
  s += '  (princ)\n';
  s += ')\n';
  s += '(princ "\\n三通脚本已加载，输入命令: ' + cmd + '\\n")\n';
  return s;
}

/**
 * 异径管 3D 实体：大端圆 → 小端圆 LOFT 放样外轮廓 − 内轮廓
 */
export function reducerLisp(opts: {
  dn: number | string;
  bigOd: number;
  smallOd: number;
  wall: number;
  len: number;
  cmd?: string;
}): string {
  const { dn, bigOd, smallOd, wall, len } = opts;
  const cmd = opts.cmd ?? `MREDUCER_${dn}`;
  let s = header(`异径管 DN${dn} 实体生成命令 : ${cmd}`, '轴线沿 X，大端在左');
  s += `(defun c:${cmd} (/ ins rB rS rBi rSi l)\n`;
  s += '  (setq ins (getpoint "\\n指定大端底面圆心: "))\n';
  s += `  (setq l ${fmtNum(len)})\n`;
  s += `  (setq rB (/ ${fmtNum(bigOd)} 2.0))\n`;
  s += `  (setq rS (/ ${fmtNum(smallOd)} 2.0))\n`;
  s += `  (setq rBi (- rB ${fmtNum(wall)}))\n`;
  s += `  (setq rSi (- rS ${fmtNum(wall)}))\n`;
  s += '  (command "_CIRCLE" ins rB)\n';
  s += '  (setq c1 (entlast))\n';
  s += '  (command "_CIRCLE" (list (+ (car ins) l) (cadr ins) (caddr ins)) rS)\n';
  s += '  (setq c2 (entlast))\n';
  s += '  (command "_LOFT" c1 c2 "" "")\n';
  s += '  (setq s1 (entlast))\n';
  s += '  (command "_CIRCLE" ins rBi)\n';
  s += '  (setq c3 (entlast))\n';
  s += '  (command "_CIRCLE" (list (+ (car ins) l) (cadr ins) (caddr ins)) rSi)\n';
  s += '  (setq c4 (entlast))\n';
  s += '  (command "_LOFT" c3 c4 "" "")\n';
  s += subtract('s1', '(entlast)');
  s += '  (princ "\\n异径管实体已生成")\n';
  s += '  (princ)\n';
  s += ')\n';
  s += '(princ "\\n异径管脚本已加载，输入命令: ' + cmd + '\\n")\n';
  return s;
}

export type CadScriptKind = 'flange' | 'pipe' | 'elbow' | 'tee' | 'reducer';

/** 默认命令名前缀 */
export function cadCmd(kind: CadScriptKind, dn: number | string, extra = ''): string {
  const p = { flange: 'MFLANGE', pipe: 'MPIPE', elbow: 'MELBOW', tee: 'MTEE', reducer: 'MREDUCER' }[
    kind
  ];
  const dnStr = String(dn).replace(/[^0-9]/g, '');
  return extra ? `${p}_${dnStr}_${extra.replace(/[^0-9a-zA-Z]/g, '')}` : `${p}_${dnStr}`;
}