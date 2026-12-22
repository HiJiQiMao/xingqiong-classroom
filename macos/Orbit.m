#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

// The standalone page is the only resource loaded by this native window.
@interface Orbit : NSObject <NSApplicationDelegate, WKNavigationDelegate, WKDownloadDelegate>
@property(strong) NSWindow *window;
@property(strong) WKWebView *web;
@property(strong) NSURL *file;
@property BOOL checking;
@end

static NSMenu *submenu(NSMenu *bar, NSString *title) {
    NSMenu *menu = [[NSMenu alloc] initWithTitle:title];
    [bar addItemWithTitle:title action:nil keyEquivalent:@""].submenu = menu;
    return menu;
}

@implementation Orbit
- (void)installMenus {
    NSMenu *bar = [NSMenu new];
    NSMenu *main = submenu(bar, @"星穹课堂");
    [main addItemWithTitle:@"关于星穹课堂" action:@selector(orderFrontStandardAboutPanel:) keyEquivalent:@""];
    [main addItem:[NSMenuItem separatorItem]];
    [main addItemWithTitle:@"隐藏星穹课堂" action:@selector(hide:) keyEquivalent:@"h"];
    [main addItemWithTitle:@"隐藏其他" action:@selector(hideOtherApplications:) keyEquivalent:@"h"]
        .keyEquivalentModifierMask = NSEventModifierFlagCommand | NSEventModifierFlagOption;
    [main addItemWithTitle:@"全部显示" action:@selector(unhideAllApplications:) keyEquivalent:@""];
    [main addItem:[NSMenuItem separatorItem]];
    [main addItemWithTitle:@"退出星穹课堂" action:@selector(terminate:) keyEquivalent:@"q"];

    NSMenu *file = submenu(bar, @"文件");
    [file addItemWithTitle:@"在浏览器中打开" action:@selector(openBrowser:) keyEquivalent:@"b"].target = self;
    [file addItemWithTitle:@"重新载入" action:@selector(refresh:) keyEquivalent:@"r"].target = self;
    [file addItem:[NSMenuItem separatorItem]];
    [file addItemWithTitle:@"关闭窗口" action:@selector(performClose:) keyEquivalent:@"w"];

    NSMenu *edit = submenu(bar, @"编辑");
    [edit addItemWithTitle:@"撤销" action:@selector(history:) keyEquivalent:@"z"].target = self;
    NSMenuItem *redo = [edit addItemWithTitle:@"重做" action:@selector(history:) keyEquivalent:@"z"];
    redo.target = self;
    redo.keyEquivalentModifierMask = NSEventModifierFlagCommand | NSEventModifierFlagShift;
    [edit addItem:[NSMenuItem separatorItem]];
    [edit addItemWithTitle:@"剪切" action:@selector(cut:) keyEquivalent:@"x"];
    [edit addItemWithTitle:@"复制" action:@selector(copy:) keyEquivalent:@"c"];
    [edit addItemWithTitle:@"粘贴" action:@selector(paste:) keyEquivalent:@"v"];
    [edit addItemWithTitle:@"全选" action:@selector(selectAll:) keyEquivalent:@"a"];

    NSMenu *view = submenu(bar, @"显示");
    [view addItemWithTitle:@"实际大小" action:@selector(zoomPage:) keyEquivalent:@"0"].target = self;
    [view addItemWithTitle:@"放大" action:@selector(zoomPage:) keyEquivalent:@"+"].target = self;
    NSMenuItem *equals = [view addItemWithTitle:@"放大" action:@selector(zoomPage:) keyEquivalent:@"="];
    equals.target = self;
    equals.hidden = YES;
    equals.allowsKeyEquivalentWhenHidden = YES;
    [view addItemWithTitle:@"缩小" action:@selector(zoomPage:) keyEquivalent:@"-"].target = self;
    [view addItem:[NSMenuItem separatorItem]];
    [view addItemWithTitle:@"进入全屏幕" action:@selector(toggleFullScreen:) keyEquivalent:@"f"]
        .keyEquivalentModifierMask = NSEventModifierFlagCommand | NSEventModifierFlagControl;

    NSMenu *go = submenu(bar, @"前往");
    NSArray *routes = @[@[@"星穹桌面", @"home"], @[@"课程中心", @"courses"],
                        @[@"三角函数", @"trig"], @[@"3D 实验室", @"studio"]];
    NSInteger key = 1;
    for (NSArray *route in routes) {
        NSMenuItem *item = [go addItemWithTitle:route[0] action:@selector(navigate:)
                                  keyEquivalent:@(key++).stringValue];
        item.representedObject = route[1];
        item.target = self;
    }

    NSMenu *window = submenu(bar, @"窗口");
    [window addItemWithTitle:@"最小化" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
    [window addItemWithTitle:@"缩放" action:@selector(performZoom:) keyEquivalent:@""];
    NSApp.mainMenu = bar;
    NSApp.windowsMenu = window;
}
- (void)navigate:(NSMenuItem *)item {
    NSString *js = [NSString stringWithFormat:
        @"document.dispatchEvent(new CustomEvent('orbit-navigate',{detail:'%@'}))", item.representedObject];
    [self.web evaluateJavaScript:js completionHandler:nil];
}
- (void)zoomPage:(NSMenuItem *)item {
    NSInteger step = lround(self.web.pageZoom * 10);
    step += [item.keyEquivalent isEqual:@"-"] ? -1 : 1;
    self.web.pageZoom = [item.keyEquivalent isEqual:@"0"] ? 1.0 : MAX(8, MIN(20, step)) / 10.0;
}
- (void)history:(NSMenuItem *)item {
    BOOL redo = (item.keyEquivalentModifierMask & NSEventModifierFlagShift) != 0;
    SEL nativeAction = redo ? @selector(redo:) : @selector(undo:);
    NSWindow *window = NSApp.keyWindow;
    if (window != self.window || window.attachedSheet) {
        [NSApp sendAction:nativeAction to:nil from:item];
        return;
    }
    // Give the active drawing tool its shortcut first. Text fields use WebKit's native undo stack.
    NSString *js = [NSString stringWithFormat:
        @"(()=>{const focus=document.activeElement||document.body;"
         "if(focus.isContentEditable||focus.matches('input:not([type=range]),textarea,select'))return false;"
         "const target=focus.closest('dialog[open]')||document.querySelector('dialog[open]')||focus;"
         "const redo=%@;"
         "const ink=target.querySelector('.inkTools:not([hidden]) [data-lab='+(redo?'redo':'undo')+']');"
         "if(ink&&ink.getClientRects().length){ink.click(); return true;}"
         "return !target.dispatchEvent(new KeyboardEvent('keydown',{key:'z',code:'KeyZ',"
             "metaKey:true,shiftKey:redo,bubbles:true,cancelable:true}));})()", redo ? @"true" : @"false"];
    [self.web evaluateJavaScript:js completionHandler:^(id handled, NSError *error) {
        if (!error && ![handled boolValue] && NSApp.keyWindow == window && !window.attachedSheet)
            [NSApp sendAction:nativeAction to:nil from:item];
    }];
}
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    self.file = [NSBundle.mainBundle URLForResource:@"index" withExtension:@"html" subdirectory:@"site"];
    self.checking = [NSProcessInfo.processInfo.arguments containsObject:@"--check"];
    [self installMenus];
    NSRect screen = NSScreen.mainScreen.visibleFrame;
    NSRect bounds = NSMakeRect(0,0,MIN(1520,screen.size.width-28),MIN(960,screen.size.height-60));
    self.window = [[NSWindow alloc] initWithContentRect:bounds styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskMiniaturizable|NSWindowStyleMaskResizable backing:NSBackingStoreBuffered defer:NO];
    self.window.title = @"星穹课堂";
    self.window.releasedWhenClosed = NO;
    self.window.contentMinSize = NSMakeSize(650,520);
    self.window.appearance = [NSAppearance appearanceNamed:NSAppearanceNameDarkAqua];
    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    config.preferences.elementFullscreenEnabled = YES;
    config.preferences.tabFocusesLinks = YES;
    if (self.checking) config.websiteDataStore = [WKWebsiteDataStore nonPersistentDataStore];
    self.web = [[WKWebView alloc] initWithFrame:bounds configuration:config];
    self.web.navigationDelegate = self;
    self.window.contentView = self.web;
    [self.window makeFirstResponder:self.web];
    [self.window center];
    if (!self.checking) {
        [self.window makeKeyAndOrderFront:nil];
        [NSApp activateIgnoringOtherApps:YES];
    } else {
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 32*NSEC_PER_SEC),dispatch_get_main_queue(),^{exit(2);});
    }
    [self refresh:nil];
}
- (void)openBrowser:(id)sender { [NSWorkspace.sharedWorkspace openURL:self.file]; }
- (void)refresh:(id)sender { [self.web loadFileURL:self.file allowingReadAccessToURL:self.file.URLByDeletingLastPathComponent]; }
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)sender { return YES; }
- (void)webView:(WKWebView *)web didFinishNavigation:(WKNavigation *)nav {
    if (!self.checking) return;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 2*NSEC_PER_SEC),dispatch_get_main_queue(),^{
        NSString *js =
            @"const q=s=>document.querySelector(s);"
             "const go=detail=>document.dispatchEvent(new CustomEvent('orbit-navigate',{detail}));"
             "if(!q('.v11-view canvas')?.getContext('webgl2'))return 'Preview failed';"
             "if(!q('.v11-trig')||!q('.v11-studio'))return 'Shortcuts missing';"
             "go('courses');"
             "const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));"
             "const ids=['physics-42','chem-58','math-1','bio-0','geo-14','english-8'];"
             "for(const id of ids){"
             "const card=q('[data-study='+id+']');if(!card)return 'Missing tile '+id;"
             "card.click();"
             "for(let n=0;n<60&&!q('#lesson12[open] .l12-readout');n++)await wait(36);"
             "const read=()=>q('#lesson12[open] .l12-readout')?.textContent;"
             "if(!read())return 'Unreadable '+id;"
             "if(id==='physics-42'){"
             "if(!q('#lesson12 .l12-model canvas')?.getContext('webgl2'))return 'Missing model';"
             "const slider=q('#lesson12 input[type=range]');slider.value='625';slider.dispatchEvent(new Event('input',{bubbles:true}));"
             "if(!read().includes('做功'))return 'Wrong stroke '+read();"
             "q('#lesson12 [data-act=record]').click();if(!q('#lesson12 [data-recall]'))return 'No sample';"
             "q('#lesson12 [data-act=flat]').click();if(q('#lesson12 .l12-canvas').hidden)return 'Missing diagram';}"
             "if(id==='english-8'){q('#lesson12 [data-act=translate]').click();if(!q('.l12-zh'))return 'No translation';}"
             "q('#lesson12 [data-act=close]').click();}"
             "go('trig');"
             "if(!q('#explore[open]')||document.querySelectorAll('#explore [data-step8]').length!==5)return 'Trig failed';"
             "go('studio');"
             "if(!q('#studio[open][data-rig=pendulum]')||document.querySelectorAll('#studio .rigTabs button').length!==6)return 'Studio failed';"
             "go('home');q('.v11-start').click();"
             "if(!q('#stage canvas:not([hidden])')?.getContext('webgl2')||q('dialog[open]'))return 'WebGL failed';"
             "q('[data-scene=\"1\"]').click();q('[data-do=quiz]').click();"
             "return [document.title,'六科新课正常',document.querySelectorAll('.answers button').length].join(' / ');";
        [web callAsyncJavaScript:js arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id value, NSError *error){
            NSLog(@"课堂启动自检 %@ %@",value,error?:@"");
            exit([value isKindOfClass:NSString.class] && [value containsString:@"昼夜交替"] && [value hasSuffix:@" / 3"] ? 0 : 1);
        }];
    });
}
- (void)webView:(WKWebView *)web decidePolicyForNavigationAction:(WKNavigationAction *)action decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    if (action.shouldPerformDownload) { decide(WKNavigationActionPolicyDownload); return; }
    decide(action.request.URL.isFileURL ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}
- (void)webView:(WKWebView *)web navigationAction:(WKNavigationAction *)action didBecomeDownload:(WKDownload *)download { download.delegate=self; }
- (void)download:(WKDownload *)download decideDestinationUsingResponse:(NSURLResponse *)response suggestedFilename:(NSString *)filename completionHandler:(void (^)(NSURL *))done {
    NSSavePanel *panel = [NSSavePanel savePanel];
    panel.nameFieldStringValue = filename.lastPathComponent;
    [panel beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result){ done(result==NSModalResponseOK ? panel.URL : nil); }];
}
- (void)download:(WKDownload *)download didFailWithError:(NSError *)error resumeData:(NSData *)data {
    if (error.code!=NSURLErrorCancelled) [self.window presentError:error];
}
@end
int main(int argc, char **argv) {
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        [app setActivationPolicy:NSApplicationActivationPolicyRegular];
        Orbit *delegate = [Orbit new];
        app.delegate = delegate;
        [app run];
    }
    return 0;
}
