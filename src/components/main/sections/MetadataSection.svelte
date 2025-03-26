<script lang="ts">
    import { data } from "$lib/stores/data"
    import Input from "../Input.svelte"
</script>

<div class="space-y-4">
    <Input label="Test Date" type="text" bind:value={$data.test_date} />
    <Input label="Test Name" bind:value={$data.test_name} />
    <Input label="Test Short Name" bind:value={$data.test_short_name} />
</div>
