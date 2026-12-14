.class public Lcom/dygame/common/ModSavePicker;
.super Ljava/lang/Object;
.source "ModSavePicker.java"

.field private static volatile result:Ljava/lang/String;

.field private static final REQ_EXPORT:I = 0x4f23

.field private static final REQ_IMPORT:I = 0x4f22

.field private static final REQ_PERMISSION:I = 0x4f21

.field private static volatile pendingExportText:Ljava/lang/String;

.field private static volatile pendingImportText:Ljava/lang/String;


.method public static hasStoragePermission()Z
    .locals 3

    sget-object v0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    if-eqz v0, :no

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x21
    if-ge v1, v2, :yes
    const/16 v2, 0x17
    if-lt v1, v2, :yes
    const-string v1, "android.permission.READ_EXTERNAL_STORAGE"
    invoke-virtual {v0, v1}, Landroid/app/Activity;->checkSelfPermission(Ljava/lang/String;)I
    move-result v1
    if-nez v1, :no
    const-string v1, "android.permission.WRITE_EXTERNAL_STORAGE"
    invoke-virtual {v0, v1}, Landroid/app/Activity;->checkSelfPermission(Ljava/lang/String;)I
    move-result v1
    if-eqz v1, :yes
    :no
    const/4 v0, 0x0

    return v0

    :yes
    const/4 v0, 0x1

    return v0
.end method


.method public static requestStoragePermission()V
    .locals 5

    sget-object v0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    if-eqz v0, :done

    const/4 v1, 0x2

    new-array v1, v1, [Ljava/lang/String;

    const/4 v2, 0x0

    const-string v3, "android.permission.READ_EXTERNAL_STORAGE"

    aput-object v3, v1, v2

    const/4 v2, 0x1

    const-string v3, "android.permission.WRITE_EXTERNAL_STORAGE"

    aput-object v3, v1, v2

    const/16 v2, 0x4f21

    invoke-virtual {v0, v1, v2}, Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V

    :done
    return-void
.end method


.method public static openImportPicker()V
    .locals 4

    sget-object v0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    if-eqz v0, :done

    const-string v1, ""
    sput-object v1, Lcom/dygame/common/ModSavePicker;->result:Ljava/lang/String;
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v2, "*/*"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v2, "android.intent.category.OPENABLE"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const/4 v2, 0x1

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    const-string v2, "com.android.externalstorage.documents"

    const-string v3, "primary:Download"

    invoke-static {v2, v3}, Landroid/provider/DocumentsContract;->buildDocumentUri(Ljava/lang/String;Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    const-string v3, "android.intent.extra.INITIAL_URI"

    invoke-virtual {v1, v3, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    const/16 v2, 0x4f22

    invoke-virtual {v0, v1, v2}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V

    :done
    return-void
.end method


.method public static openExportPicker()V
    .locals 4

    sget-object v0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    if-eqz v0, :done

    const-string v1, ""
    sput-object v1, Lcom/dygame/common/ModSavePicker;->result:Ljava/lang/String;
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.intent.action.CREATE_DOCUMENT"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v2, "application/json"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v2, "android.intent.extra.TITLE"

    const-string v3, "hyrjgd_save_export.json"

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v2, "com.android.externalstorage.documents"

    const-string v3, "primary:Download"

    invoke-static {v2, v3}, Landroid/provider/DocumentsContract;->buildDocumentUri(Ljava/lang/String;Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    const-string v3, "android.intent.extra.INITIAL_URI"

    invoke-virtual {v1, v3, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    const/4 v2, 0x2

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    const/16 v2, 0x4f23

    invoke-virtual {v0, v1, v2}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V

    :done
    return-void
.end method


.method public static setExportText(Ljava/lang/String;)V
    .locals 0

    sput-object p0, Lcom/dygame/common/ModSavePicker;->pendingExportText:Ljava/lang/String;

    return-void
.end method


.method public static getImportText()Ljava/lang/String;
    .locals 1

    sget-object v0, Lcom/dygame/common/ModSavePicker;->pendingImportText:Ljava/lang/String;

    if-eqz v0, :empty

    return-object v0

    :empty
    const-string v0, ""

    return-object v0
.end method


.method public static onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    .locals 2

    const/16 v0, 0x4f21

    if-ne p0, v0, :done

    sget-object v0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    if-eqz v0, :done

    invoke-static {}, Lcom/dygame/common/ModSavePicker;->hasStoragePermission()Z
    move-result v1
    if-nez v1, :granted
    :denied
    const-string v1, "PERMISSION_DENIED"

    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->writeResult(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    :granted
    const-string v1, "PERMISSION_GRANTED"

    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->writeResult(Landroid/content/Context;Ljava/lang/String;)V

    :done
    return-void
.end method


.method public static onActivityResult(IILandroid/content/Intent;)V
    .locals 8

    const/16 v0, 0x4f22

    if-eq p0, v0, :import

    const/16 v0, 0x4f23

    if-eq p0, v0, :export

    return-void

    :import
    sget-object v0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    if-eqz v0, :done

    const/4 v1, -0x1

    if-ne p1, v1, :cancel

    if-eqz p2, :cancel

    invoke-virtual {p2}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    if-eqz v1, :cancel

    :try_start
    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->readUriText(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :import_text_ok

    new-instance v2, Ljava/io/IOException;

    const-string v3, "Empty selected file"

    invoke-direct {v2, v3}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v2

    :import_text_ok

    sput-object v1, Lcom/dygame/common/ModSavePicker;->pendingImportText:Ljava/lang/String;

    const-string v1, "IMPORT_OK"

    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->writeResult(Landroid/content/Context;Ljava/lang/String;)V

    return-void
    :try_end
    .catch Ljava/lang/Exception; {:try_start .. :try_end} :import_error

    :export
    sget-object v0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    if-eqz v0, :done

    const/4 v1, -0x1

    if-ne p1, v1, :cancel

    if-eqz p2, :cancel

    invoke-virtual {p2}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v1

    if-eqz v1, :cancel

    :try_start_export
    sget-object v2, Lcom/dygame/common/ModSavePicker;->pendingExportText:Ljava/lang/String;
    const-string v3, "UTF-8"
    invoke-virtual {v2, v3}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B
    move-result-object v2
    invoke-virtual {v0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;
    move-result-object v3
    const-string v4, "wt"
    invoke-virtual {v3, v1, v4}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;Ljava/lang/String;)Ljava/io/OutputStream;
    move-result-object v3
    invoke-virtual {v3, v2}, Ljava/io/OutputStream;->write([B)V
    invoke-virtual {v3}, Ljava/io/OutputStream;->close()V
    const-string v1, "EXPORT_OK"

    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->writeResult(Landroid/content/Context;Ljava/lang/String;)V

    return-void
    :try_end_export
    .catch Ljava/lang/Exception; {:try_start_export .. :try_end_export} :export_error

    :cancel
    const-string v1, "CANCELLED"

    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->writeResult(Landroid/content/Context;Ljava/lang/String;)V

    :done
    return-void

    :import_error
    move-exception v1

    const-string v2, "ModSavePicker"

    const-string v3, "import"

    invoke-static {v2, v3, v1}, Landroid/util/Log;->e(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    const-string v1, "IMPORT_ERROR"

    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->writeResult(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    :export_error
    move-exception v1

    const-string v2, "ModSavePicker"

    const-string v3, "export"

    invoke-static {v2, v3, v1}, Landroid/util/Log;->e(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    const-string v1, "EXPORT_ERROR"

    invoke-static {v0, v1}, Lcom/dygame/common/ModSavePicker;->writeResult(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method


.method private static readUriText(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;
    .locals 5

    new-instance v0, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v0}, Ljava/io/ByteArrayOutputStream;-><init>()V

    invoke-static {p0, p1}, Lcom/dygame/common/ModSavePicker;->openUriInput(Landroid/content/Context;Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object v1

    const/16 v2, 0x2000

    new-array v2, v2, [B

    :read_loop
    invoke-virtual {v1, v2}, Ljava/io/InputStream;->read([B)I

    move-result v3

    if-ltz v3, :read_done
    invoke-virtual {v0}, Ljava/io/ByteArrayOutputStream;->size()I
    move-result v4
    const/high16 p0, 0x800000
    if-lt v4, p0, :append
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    new-instance v4, Ljava/io/IOException;
    invoke-direct {v4}, Ljava/io/IOException;-><init>()V
    throw v4
    :append

    const/4 v4, 0x0

    invoke-virtual {v0, v2, v4, v3}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :read_loop

    :read_done
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    const-string v1, "UTF-8"

    invoke-virtual {v0, v1}, Ljava/io/ByteArrayOutputStream;->toString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method


.method private static openUriInput(Landroid/content/Context;Landroid/net/Uri;)Ljava/io/InputStream;
    .locals 1
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;
    move-result-object v0
    invoke-virtual {v0, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;
    move-result-object v0
    return-object v0
.end method

.method private static writeResult(Landroid/content/Context;Ljava/lang/String;)V
    .locals 0
    sput-object p1, Lcom/dygame/common/ModSavePicker;->result:Ljava/lang/String;
    return-void
.end method

.method public static getResult()Ljava/lang/String;
    .locals 1
    sget-object v0, Lcom/dygame/common/ModSavePicker;->result:Ljava/lang/String;
    if-nez v0, :done
    const-string v0, ""
    :done
    return-object v0
.end method
