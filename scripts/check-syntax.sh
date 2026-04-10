#!/bin/bash

# 语法检查脚本
echo "=== 检查 Vue 文件语法 ==="

# 检查所有 Vue 文件中的 methods 对象
echo ""
echo "检查 methods 对象中的逗号..."

# 查找所有 methods 对象，检查方法之间是否有逗号
errors=0

for file in frontend-user/src/**/*.vue; do
  if [ -f "$file" ]; then
    echo "检查: $file"
    
    # 检查 methods 对象中方法后是否缺少逗号（除了最后一个方法）
    # 查找方法定义后直接跟另一个方法定义的情况（缺少逗号）
    if grep -n "^\s\+[a-zA-Z_][a-zA-Z0-9_]*([^)]*)\s*{$" "$file" | grep -A1 "^\s\+}\s*$" | grep -B1 "^\s\+[a-zA-Z_][a-zA-Z0-9_]*([^)]*)\s*{$" > /dev/null 2>&1; then
      echo "  ⚠️  可能存在问题"
      errors=$((errors + 1))
    fi
  fi
done

echo ""
if [ $errors -eq 0 ]; then
  echo "✅ 所有文件语法检查通过！"
else
  echo "❌ 发现 $errors 个潜在问题"
fi

echo ""
echo "=== 检查完成 ==="
