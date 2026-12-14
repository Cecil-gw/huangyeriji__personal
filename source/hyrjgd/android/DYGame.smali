.class public Lcom/dygame/common/DYGame;
.super Lorg/cocos2dx/javascript/AppActivity;
.source "DYGame.java"


# static fields
.field public static MAX_LOADING_TICK1:I = 0x9c4

.field public static MAX_LOADING_TICK2:I = 0x1388

.field public static theActivity:Lcom/dygame/common/DYGame;

.field public static thePrefs:Landroid/content/SharedPreferences;


# instance fields
.field private mViewLoading1:Landroid/view/View;

.field private mViewLoading2:Landroid/view/View;

.field private mViewRoot:Landroid/view/View;


# direct methods
.method static constructor <clinit>()V
    .locals 0

    return-void
.end method

.method public constructor <init>()V
    .locals 1

    .line 28
    invoke-direct {p0}, Lorg/cocos2dx/javascript/AppActivity;-><init>()V

    const/4 v0, 0x0

    .line 33
    iput-object v0, p0, Lcom/dygame/common/DYGame;->mViewRoot:Landroid/view/View;

    .line 34
    iput-object v0, p0, Lcom/dygame/common/DYGame;->mViewLoading1:Landroid/view/View;

    .line 35
    iput-object v0, p0, Lcom/dygame/common/DYGame;->mViewLoading2:Landroid/view/View;

    return-void
.end method

.method private initEnv()V
    .locals 0

    .line 72
    sput-object p0, Lcom/dygame/common/DYGame;->theActivity:Lcom/dygame/common/DYGame;

    return-void
.end method

.method private onCustomCreate()V
    .locals 1

    .line 123
    invoke-static {p0}, Landroid/preference/PreferenceManager;->getDefaultSharedPreferences(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object v0

    sput-object v0, Lcom/dygame/common/DYGame;->thePrefs:Landroid/content/SharedPreferences;

    .line 124
    invoke-direct {p0}, Lcom/dygame/common/DYGame;->onCustomLayout()V

    const/4 v0, 0x1

    .line 125
    invoke-static {v0}, Lcom/tencent/ysdk/api/YSDKApi;->setSensitivePermissionSwitchStatus(Z)V

    return-void
.end method

.method private onCustomDestroy()V
    .locals 0

    .line 142
    invoke-static {}, Lcom/tencent/ysdk/api/YSDKApi;->setAntiAddictGameEnd()Z

    return-void
.end method

.method private onCustomLayout()V
    .locals 4

    .line 93
    invoke-static {p0}, Landroid/view/LayoutInflater;->from(Landroid/content/Context;)Landroid/view/LayoutInflater;

    move-result-object v0

    const v1, 0x7f07001c

    const/4 v2, 0x0

    .line 94
    invoke-virtual {v0, v1, v2}, Landroid/view/LayoutInflater;->inflate(ILandroid/view/ViewGroup;)Landroid/view/View;

    move-result-object v0

    .line 95
    iget-object v1, p0, Lcom/dygame/common/DYGame;->mFrameLayout:Lorg/cocos2dx/lib/ResizeLayout;

    invoke-virtual {v1, v0}, Lorg/cocos2dx/lib/ResizeLayout;->addView(Landroid/view/View;)V

    .line 96
    iput-object v0, p0, Lcom/dygame/common/DYGame;->mViewRoot:Landroid/view/View;

    .line 98
    iget-object v0, p0, Lcom/dygame/common/DYGame;->mViewRoot:Landroid/view/View;

    const v1, 0x7f060090

    invoke-virtual {v0, v1}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/dygame/common/DYGame;->mViewLoading1:Landroid/view/View;

    .line 99
    iget-object v0, p0, Lcom/dygame/common/DYGame;->mViewRoot:Landroid/view/View;

    const v1, 0x7f060091

    invoke-virtual {v0, v1}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/dygame/common/DYGame;->mViewLoading2:Landroid/view/View;

    .line 101
    new-instance v0, Lcom/dygame/common/DYGame$1;

    invoke-direct {v0, p0}, Lcom/dygame/common/DYGame$1;-><init>(Lcom/dygame/common/DYGame;)V

    .line 118
    sget v1, Lcom/dygame/common/DYGame;->MAX_LOADING_TICK1:I

    int-to-long v1, v1

    const/4 v3, 0x0

    invoke-virtual {v0, v3, v1, v2}, Landroid/os/Handler;->sendEmptyMessageDelayed(IJ)Z

    return-void
.end method

.method private onCustomPause()V
    .locals 0

    return-void
.end method

.method private onCustomResume()V
    .locals 1

    .line 136
    invoke-static {}, Lcom/dygame/open/common/DYLoginHandlerOpen;->getInstance()Lcom/dygame/open/common/DYLoginHandlerOpen;

    move-result-object v0

    invoke-virtual {v0}, Lcom/dygame/open/common/DYLoginHandlerOpen;->tryNotifyWXFail()V

    .line 137
    invoke-static {}, Lcom/dygame/open/common/DYIAPHandlerOpen;->getInstance()Lcom/dygame/open/common/DYIAPHandlerOpen;

    move-result-object v0

    invoke-virtual {v0}, Lcom/dygame/open/common/DYIAPHandlerOpen;->tryCheckOrder()V

    return-void
.end method


# virtual methods
.method public doHideLoading(Ljava/lang/String;)V
    .locals 1

    .line 87
    iget-object p1, p0, Lcom/dygame/common/DYGame;->mViewLoading1:Landroid/view/View;

    const/4 v0, 0x4

    invoke-virtual {p1, v0}, Landroid/view/View;->setVisibility(I)V

    .line 88
    iget-object p1, p0, Lcom/dygame/common/DYGame;->mViewLoading2:Landroid/view/View;

    invoke-virtual {p1, v0}, Landroid/view/View;->setVisibility(I)V

    return-void
.end method

.method public doHideLoading1()V
    .locals 2

    .line 76
    iget-object v0, p0, Lcom/dygame/common/DYGame;->mViewLoading1:Landroid/view/View;

    if-eqz v0, :cond_0

    const/4 v1, 0x4

    .line 77
    invoke-virtual {v0, v1}, Landroid/view/View;->setVisibility(I)V

    :cond_0
    return-void
.end method

.method public doHideLoading2()V
    .locals 2

    .line 82
    iget-object v0, p0, Lcom/dygame/common/DYGame;->mViewLoading2:Landroid/view/View;

    if-eqz v0, :cond_0

    const/4 v1, 0x4

    .line 83
    invoke-virtual {v0, v1}, Landroid/view/View;->setVisibility(I)V

    :cond_0
    return-void
.end method

.method protected onActivityResult(IILandroid/content/Intent;)V
    .locals 1

    .line 154
    invoke-super {p0, p1, p2, p3}, Lorg/cocos2dx/javascript/AppActivity;->onActivityResult(IILandroid/content/Intent;)V

    invoke-static {p1, p2, p3}, Lcom/dygame/common/ModSavePicker;->onActivityResult(IILandroid/content/Intent;)V

    .line 157
    invoke-static {}, Lcom/dygame/open/common/DYLoginHandlerOpen;->getInstance()Lcom/dygame/open/common/DYLoginHandlerOpen;

    move-result-object v0

    invoke-virtual {v0}, Lcom/dygame/open/common/DYLoginHandlerOpen;->isInited()Z

    move-result v0

    if-eqz v0, :cond_0

    .line 158
    invoke-static {p1, p2, p3}, Lcom/tencent/ysdk/api/YSDKApi;->onActivityResult(IILandroid/content/Intent;)V

    :cond_0
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 0

    .line 39
    invoke-super {p0, p1}, Lorg/cocos2dx/javascript/AppActivity;->onCreate(Landroid/os/Bundle;)V

    .line 40
    invoke-direct {p0}, Lcom/dygame/common/DYGame;->initEnv()V

    .line 42
    invoke-direct {p0}, Lcom/dygame/common/DYGame;->onCustomCreate()V

    return-void
.end method

.method protected onDestroy()V
    .locals 0

    .line 65
    invoke-super {p0}, Lorg/cocos2dx/javascript/AppActivity;->onDestroy()V

    .line 67
    invoke-direct {p0}, Lcom/dygame/common/DYGame;->onCustomDestroy()V

    return-void
.end method

.method protected onNewIntent(Landroid/content/Intent;)V
    .locals 0

    .line 165
    invoke-super {p0, p1}, Lorg/cocos2dx/javascript/AppActivity;->onNewIntent(Landroid/content/Intent;)V

    return-void
.end method

.method protected onPause()V
    .locals 0

    .line 57
    invoke-super {p0}, Lorg/cocos2dx/javascript/AppActivity;->onPause()V

    .line 59
    invoke-direct {p0}, Lcom/dygame/common/DYGame;->onCustomPause()V

    return-void
.end method

.method public onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    .locals 0

    invoke-static {p1, p2, p3}, Lcom/dygame/common/ModSavePicker;->onRequestPermissionsResult(I[Ljava/lang/String;[I)V

    const/4 p1, 0x1

    .line 131
    invoke-static {p1}, Lcom/tencent/ysdk/api/YSDKApi;->setSensitivePermissionSwitchStatus(Z)V

    return-void
.end method

.method protected onRestart()V
    .locals 0

    .line 171
    invoke-super {p0}, Lorg/cocos2dx/javascript/AppActivity;->onRestart()V

    return-void
.end method

.method protected onResume()V
    .locals 0

    .line 49
    invoke-super {p0}, Lorg/cocos2dx/javascript/AppActivity;->onResume()V

    .line 51
    invoke-direct {p0}, Lcom/dygame/common/DYGame;->onCustomResume()V

    return-void
.end method

.method protected onStop()V
    .locals 0

    .line 148
    invoke-super {p0}, Lorg/cocos2dx/javascript/AppActivity;->onStop()V

    return-void
.end method
