<script>
    import { data } from "$lib/stores/data"
</script>

<div>
    <div>Test metadata:</div>
    <div>
        Test Date: <input
            value={$data.test_date}
            on:input={(e) => {
                data.update((d) => ({
                    ...d,
                    test_date: e.currentTarget.value,
                }))
            }}
        />
    </div>
    <div>
        Test Name: <input
            value={$data.test_name}
            on:input={(e) => {
                data.update((d) => ({
                    ...d,
                    test_name: e.currentTarget.value,
                }))
            }}
        />
    </div>
    <div>
        Test Short Name: <input
            value={$data.test_short_name}
            on:input={(e) => {
                data.update((d) => ({
                    ...d,
                    test_short_name: e.currentTarget.value,
                }))
            }}
        />
    </div>
</div>
