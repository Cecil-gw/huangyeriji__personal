# 《荒野日记：孤岛》v2026.12.14.2 修改原理

从 [main.js](main.js) 的启动过程、[project.js](project.js) 的业务逻辑以及 [Android 文件桥接](android/ModSavePicker.smali) 三处可以追踪本次变更。下文的函数名可直接在文件内搜索。

## 无贝壳挑战与客服入口

确认天赋后由 shellRun.choose 询问开局方式。创建角色时，挑战局在 core.shellRunId 记录本局标识。普通局与旧存档没有标识，不能中途加入。两处设置面板调用 shellRun.mount 展示状态，放弃后写入 core.shellQuit 并保存进度。本机还按存档编号和本局标识记录放弃状态，避免同一位置读回旧备份后恢复资格。换设备、换位置或清除本地数据后，该额外记录不随备份迁移。

贝壳购买、补料、付费加速、抽奖和复活在发放物品或请求奖励前检查消费。HYCoin.update 对挑战中的负数更新再做一次拦截。免费抽奖、倍速与天赋逻辑不受影响。

运行 node source/hyrjgd/test_challenge.cjs 可检查普通局、挑战局、放弃、恢复备份与切换存档。测试使用模拟存储，实机已确认覆盖安装和主界面启动，尚未逐项验证消费界面。客服号码同时更新在脚本和两份设置界面资源中。

## 无水印启动图标

图标保留人物与海岸，重新取景并去掉渠道角标和白边。[图标预览](icon.png) 对应 Android 清单中的 @mipmap/dy_icon。打包时替换 [资源目录](android/res/) 下 mdpi、hdpi、xhdpi、xxhdpi 四套 PNG，边长分别为 48、72、96、144 像素。图标更新时对比当时的旧版 APK 中 META-INF 以外每个文件的 SHA-256，只有这四个图标不同。已在 Android 12 上覆盖安装并启动。

## 启动与存档切换

在游戏加载邮件和登录数据前，installFiveSlots 包装 cc.sys.localStorage。HY_SLOT_SELECTED 记录下次启动的存档编号。存档 1 沿用原键，存档 2–5 添加 HY_SLOT_编号_ 前缀。

| 键 | 用途 |
| --- | --- |
| MOD_SAVE_BASE | 角色解锁、科技等基础数据 |
| MOD_SAVE_CORE | 当前冒险的序列化数据，包括角色、天赋和背包 |
| MOD_MAIL_STORE | 本地邮件 |

只隔离这三类键，其他设置仍然共用。mountFiveSlots 在主界面创建入口。切换时先调用 HYData.trySave，写入目标编号，冻结当前会话对三类键的后续写入，再执行 cc.game.restart。这样退出阶段的旧进度不会被写到新位置。复制前暂存目标数据，写入失败时尝试恢复。

## 文件导入导出

[DYGame](android/DYGame.smali) 转发权限与 Activity 回调。ModSavePicker 使用 OPEN_DOCUMENT 和 CREATE_DOCUMENT，默认目录为 Download。通过 ContentResolver 读写用户选定的 URI。导入循环读到流结束，避免首段读取后提前停止。脚本通过 getResult 接收成功、取消或错误状态。

导出使用 UTF-8 JSON，format 为 hyrjgd-local-save，version 为 1。values 保留三个键原本的字符串表示，文件不绑定编号。导入兼容旧版直接保存键值的对象，检查基础数据对象、冒险数组和邮件数组。缺失邮件时以空数组替代。用户确认后逐项写入并读回比对，失败时尝试恢复旧值。结构检查无法保证所有内部数据都有效。

## 天赋叠加和卸下

以 core.talents 的槽位数组为准。__getTalentCount 统计出现次数，__syncTalentFlags 更新 core.talent。空位使用 2000 占位，保留数组长度，避免重新载入时补回默认天赋。

- ItemTalentForChosen 区分装备、叠加和卸下。__changeBagTalent 只改当前格，重算角色属性并保存。
- techTalent 对普通数值乘以层数。基础属性按天赋编号只结算一次，避免加成既按次数放大又被重复遍历。
- 2010、2014、2015 的百分比最多为 100%。例如每层减免 40%，三层按 100% 处理。2022 的交易折扣按剩余比例连乘，2017 的倍率只叠加超过 1 的部分。条件触发类天赋仍遵循各自的触发逻辑。

## 厨师和皮肤

旧版解锁循环从 1001 开始，忽略了厨师 1000，还将所有形态写入每个角色的列表。__roleLooks 按 role_skin 配置列出所属形态，__unlockRoleLooks 在选角页生成前补齐标记。旧档中的多余键不参与显示。

ItemRoleDesc 把原版放在首位，皮肤按钮更新立绘、介绍和选中状态。SceneSelectRole 确认时检查形态是否属于当前角色。选择原版或更换角色时清除旧选择。新建冒险时通过 setCurSkin、addSkinEffect 和 DEFAULTBUFF 应用所选形态。

## 发布文件与验证

修改文件包包含本次 APK 对应的 main.js、project.js、两个 Android 桥接文件及说明。它不包含完整 Android 工程或签名密钥。清单沿用已有 READ_EXTERNAL_STORAGE 和 WRITE_EXTERNAL_STORAGE 声明。

安装前可在 PowerShell 中运行以下命令，与 Release 附件 SHA256SUMS.txt 比对。

    Get-FileHash ./hyrjgd-v2026.12.14.2.apk -Algorithm SHA256

回归检查时建议用空存档测试复制、导入与删除，确保返回原位置后进度未变。将同一天赋装入三个槽位并逐层卸下，检查重启后的空位。最后在选角页依次切换厨师、其他角色和原版，检查名称和立绘是否一致。
