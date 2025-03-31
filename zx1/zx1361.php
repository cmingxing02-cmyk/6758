 <!DOCTYPE html>
<html lang="zh-CN">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=0.9">
    <title>🔥在线接口🔥生成工具</title>
</head>

<body>
    <h2>文件转为<u>网上链接</u></h2>
    <br>自己设定文件名和密码。请牢记密码！<br><br>
    <form method="post" action="<?php echo htmlspecialchars($_SERVER["PHP_SELF"]);?>">
        <label for="content">文件内容：</label><br>
        <textarea name="content" id="content" rows="10" cols="46" required></textarea><br>
        <br>密 码：
        <input type="text" name="password" required> 请牢记！
        <br>文件名：
        <input type="text" name="filename" id="filename" required>
        <input type="submit" value="转为链接">
    </form>
            <br><br>可改写文件，原链接不变，需输入正确密码。
          <br><br>外链网盘<a href=http://go.work.gd/pan.php>http://go.work.gd/pan.php</a>
</body>

</html>

<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // 配置参数，文件目录
    $uploadDir = '9/';
    $passwordDir = $uploadDir. '.passwords/';
    
    // 接收数据
    $content = $_POST["content"];
    $filename = preg_replace('/[^a-zA-Z0-9_\-.]/', '', $_POST["filename"]); // 过滤特殊字符
    $password = $_POST["password"];

    // 验证文件名
    if (empty($filename)) die("文件名不能为空");
    $filename = (substr($filename, -4) === '.txt')? $filename : $filename. '.txt';
    
    // 创建目录
    foreach ([$uploadDir, $passwordDir] as $dir) {
        if (!is_dir($dir)) mkdir($dir, 0755, true);
    }

    // 路径定义
    $filePath = $uploadDir. $filename;
    $pwdPath = $passwordDir. md5($filename). '.pwd'; // 使用MD5哈希存储密码文件名

    $storedHash = null;
    // 文件存在时的验证逻辑
    if (file_exists($filePath)) {
        if (file_exists($pwdPath)) {
            $storedHash = file_get_contents($pwdPath);
            if (!password_verify($password, $storedHash)) {
                //die("文件已存在，请输入正确的密码！");
                
echo "<script>alert('❗文件已存在，改写需输入正确的密码！');</script>";
die("💔文件已存在，改写需输入正确的密码！");


            }
        } else {
            die("该文件未设置密码，无法操作");
        }
    } 
    // 文件不存在时的密码存储
    else {
        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        file_put_contents($pwdPath, $passwordHash);
    }

    // 写入文件
    if (file_put_contents($filePath, $content) === false) die("文件保存失败");
    
    // 生成访问链接
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on'? "https" : "http";
    $fileLink = "{$protocol}://{$_SERVER['HTTP_HOST']}" . dirname($_SERVER['REQUEST_URI']) . "/{$filePath}";
    echo "文件链接：<a href='{$fileLink}' target='_blank'>{$fileLink}</a>";
}
?>
